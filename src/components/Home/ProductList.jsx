import React, { Fragment, useContext, useEffect, useState, useRef } from "react";
import ProductCard from "../Global/ProductCard";
import { Link, useNavigate } from "react-router-dom";
import ServiceCard from "../Global/ServiceCard";
import JobCard from "../Global/JobCard";
import axios from "axios";
import { BASE_URL } from "../../api/api";
import { AuthContext } from "../../context/authContext";
import { SearchedProductContext } from "../../context/searchedProductContext";
import { FiArrowRight, FiSliders } from "react-icons/fi";
import SlidingTabs from "../ui/SlidingTabs";
import { SkeletonCards, SkeletonGrid } from "../ui/Skeletons";
import FilterProductModal from "./FiltetProducts";

const ProductList = ({ featured, promo }) => {
  const [showServices, setShowServices] = useState(false);
  const [showJobs, setShowJobs] = useState(false);

  // Services infinite scroll states
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [loadingServices, setLoadingServices] = useState(false);
  const [services, setServices] = useState([]);

  // Jobs infinite scroll states
  const [jobPage, setJobPage] = useState(1);
  const [jobHasMore, setJobHasMore] = useState(true);
  const [loadingJobs, setLoadingJobs] = useState(false);
  const [jobs, setJobs] = useState([]);

  // Products infinite scroll states
  const [productPages, setProductPages] = useState({});
  const [productHasMore, setProductHasMore] = useState({});
  const [loadingMoreProducts, setLoadingMoreProducts] = useState({});

  // Ref to track ongoing fetch requests per category
  const fetchingRef = useRef({});

  const [FilterModal, setFilterModal] = useState(false);
  const navigate = useNavigate();
  const [products, setProducts] = useState([]);
  const [filteredProducts, setFilteredProducts] = useState([]);
  const { user, setUserProfile } = useContext(AuthContext);
  const [loading, setLoading] = useState(true);
  const [servicesLoaded, setServicesLoaded] = useState(false);
  const [jobsLoaded, setJobsLoaded] = useState(false);
  const resultsRef = useRef(null);
  const [loadingCategories, setLoadingCategories] = useState(false);
  const { searchResults, searchQuery } = useContext(SearchedProductContext);
  const [categories, setCategories] = useState([]);
  const [currentAddress, setCurrentAddress] = useState(true);
  const [paginationNum, setPaginationNum] = useState(1);
  const [mile, setMile] = useState(50);
  const [activeCategory, setActiveCategory] = useState("All");
  const [city, setCity] = useState();
  const [state, setState] = useState("");
  const [lat, setLat] = useState({
    lat: "",
    lng: "",
  });
  const [applyFilter, setApplyFilter] = useState(false);
  const [productCategory, setProductCategory] = useState("All");

  // Refs to track category sections
  const categoryRefs = useRef({});

  const getProductKey = (product) => {
    const id = product?.id || product?._id;
    if (id) return String(id);

    const name = product?.name?.trim().toLowerCase() || "";
    const categoryLabel = product?.category?.trim().toLowerCase() || "";
    return `${name}-${categoryLabel}`;
  };

  const removeDuplicateProducts = (products = []) => {
    const seen = new Set();
    return (products || []).filter((product) => {
      const key = getProductKey(product);
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  };

  const createCategoryGroup = (category, products = []) => ({
    category: category || "All",
    products: removeDuplicateProducts(
      (products || []).map((product) => ({
        ...product,
        category: category || product?.category || "All",
      }))
    ),
  });

  const normalizeGroupedProducts = (data) => {
    if (!Array.isArray(data)) {
      return [createCategoryGroup("All", [])];
    }

    const hasCategoryGroups = data.some(
      (item) => item && Array.isArray(item.products)
    );

    if (!hasCategoryGroups) {
      return [createCategoryGroup("All", data)];
    }

    const seen = new Set();
    return (data || [])
      .map((group) => {
        const category = group?.category || "All";
        const uniqueProducts = removeDuplicateProducts(
          (group?.products || []).map((product) => ({
            ...product,
            category,
          }))
        ).filter((product) => {
          const key = getProductKey(product);
          if (seen.has(key)) return false;
          seen.add(key);
          return true;
        });

        return {
          ...group,
          category,
          products: uniqueProducts,
        };
      })
      .filter((group) => Array.isArray(group.products) && group.products.length > 0);
  };

  const fetchProducts = async (category = "All") => {
    setLoading(true);

    try {
      let url = "";

      if (category === "All") {
        url = `${BASE_URL}/users/v2/home-screen-products?page=1&limit=100`;
      } else {
        url = `${BASE_URL}/users/v2/home-screen-products?category=${encodeURIComponent(
          category
        )}&page=1&limit=20`;
      }

      const res = await axios.get(url);
      const responseProducts = res?.data?.data?.products || [];
      const totalPages = res?.data?.data?.totalPages || 1;

      const productsData =
        category === "All"
          ? normalizeGroupedProducts(responseProducts)
          : [createCategoryGroup(category, responseProducts)];

      console.log("Fetched products >>>>", productsData);
      setProducts(productsData);
      setFilteredProducts(productsData);
      setProductCategory(category);
      setActiveCategory(category);
      setProductPages((prev) => ({
        ...prev,
        [category]: 2,
      }));
      setProductHasMore((prev) => ({
        ...prev,
        [category]: totalPages > 1,
      }));
    } catch (err) {
      console.log(err);
    } finally {
      setLoading(false);
    }
  };
  const handleCategoryClick = (categoryName) => {
    setActiveCategory(categoryName);
    setProductCategory(categoryName);
    fetchProducts(categoryName);
    // Picking from the pinned bar further down the page: go back to the top of the results.
    if (resultsRef.current?.getBoundingClientRect().top < 0) {
      resultsRef.current.scrollIntoView({ block: "start" });
    }
  };

  // Fetch more products for a specific category
  const fetchMoreProducts = async (categoryName) => {
    if (!productHasMore[categoryName] || loadingMoreProducts[categoryName]) {
      console.log(`Skipping fetch for ${categoryName}:`, {
        hasMore: productHasMore[categoryName],
        loading: loadingMoreProducts[categoryName],
      });
      return;
    }

    console.log(
      `Fetching more products for ${categoryName}, page:`,
      productPages[categoryName]
    );

    setLoadingMoreProducts((prev) => ({
      ...prev,
      [categoryName]: true,
    }));

    try {
      const currentPage = productPages[categoryName] || 2;
      const isAllCategory = categoryName === "All";
      const apiUrl = isAllCategory
        ? `${BASE_URL}/users/v2/home-screen-products?page=${currentPage}&limit=100`
        : `${BASE_URL}/users/home-screen-searched-products?name=&category=${encodeURIComponent(
          categoryName
        )}&subCategory=&page=${currentPage}&limit=8`;

      const res = await axios.get(apiUrl);

      console.log(`Response for ${categoryName}:`, res.data);

      const newProducts = res?.data?.data?.products || [];
      const totalPages = res?.data?.data?.totalPages || 0;

      console.log(
        `Got ${newProducts.length} products, currentPage: ${currentPage}, totalPages: ${totalPages}`
      );

      // Check if we've reached the last page
      if (currentPage >= totalPages || newProducts.length === 0) {
        console.log(`No more products for ${categoryName}`);
        setProductHasMore((prev) => ({
          ...prev,
          [categoryName]: false,
        }));
      }

      if (newProducts.length > 0) {
        setFilteredProducts((prev) =>
          prev.map((categoryData) => {
            if (categoryData.category === categoryName) {
              console.log(
                `Adding ${newProducts.length} products to ${categoryName}`
              );
              return {
                ...categoryData,
                products: removeDuplicateProducts(
                  [
                    ...(Array.isArray(categoryData?.products)
                      ? categoryData.products
                      : []),
                    ...newProducts.map((product) => ({
                      ...product,
                      category: categoryName,
                    })),
                  ]
                ),
              };
            }
            return categoryData;
          })
        );

        setProductPages((prev) => ({
          ...prev,
          [categoryName]: currentPage + 1,
        }));
      }
    } catch (error) {
      console.log("fetch more products error >>>>", error);
    } finally {
      setLoadingMoreProducts((prev) => ({
        ...prev,
        [categoryName]: false,
      }));
    }
  };

  // Fetch services (paginated)
  const fetchServices = async (pageNum) => {
    if (!hasMore || loadingServices) return;

    const options = user?.token
      ? { headers: { Authorization: `Bearer ${user?.token}` } }
      : {};

    try {
      setLoadingServices(true);
      const res = await axios.get(
        `${BASE_URL}/users/home-screen-services?page=${pageNum}`,
        options
      );

      const newServices = res?.data?.data?.services || [];
      setServices((prev) => [...prev, ...newServices]);

      if (!newServices || newServices.length === 0) {
        setHasMore(false);
      }
    } catch (error) {
      console.log("services error >>>>", error);
    } finally {
      setLoadingServices(false);
      setServicesLoaded(true);
    }
  };

  // Fetch jobs (paginated)
  const fetchJobs = async (pageNum) => {
    if (!jobHasMore || loadingJobs) return;

    try {
      setLoadingJobs(true);

      const res = await axios.get(`${BASE_URL}/users/get-jobs?page=${pageNum}`);
      console.log(res, "resresresresres");
      const newJobs = res?.data?.jobs || [];
      setJobs((prev) => [...prev, ...newJobs]);

      if (!newJobs || newJobs.length === 0) {
        setJobHasMore(false);
      }
    } catch (error) {
      console.log("jobs error >>>>", error);
    } finally {
      setLoadingJobs(false);
      setJobsLoaded(true);
    }
  };

  // Handle job like/unlike
  const handleJobLike = async (jobId) => {
    try {
      const res = await new Promise((resolve) => {
        setTimeout(() => {
          resolve({ data: { success: true } });
        }, 300);
      });

      setJobs((prev) =>
        prev.map((job) =>
          job.id === jobId ? { ...job, isLiked: !job.isLiked } : job
        )
      );
    } catch (error) {
      console.log("job like error >>>>", error);
    }
  };

  const fetchCategories = async () => {
    try {
      setLoadingCategories(true);
      const res = await axios.get(`${BASE_URL}/users/product-categories`, {
        headers: {
          Authorization: `Bearer ${user?.token}`,
        },
      });
      setCategories(res?.data?.data);
    } catch (error) {
      console.log("home screen products err >>>>", error);
    } finally {
      setLoadingCategories(false);
    }
  };

  const fetchUserProfile = async () => {
    if (user?.token) {
      try {
        const res = await axios.get(`${BASE_URL}/users/profile`, {
          headers: {
            Authorization: `Bearer ${user.token}`,

          },
        });
        setUserProfile(res?.data?.data);
      } catch (error) {
        console.error("Error fetching user profile:", error);
      }
    }
  };

  useEffect(() => {
    fetchCategories();
    fetchUserProfile();
  }, []);

  const handleShowServices = (category) => {
    if (resultsRef.current?.getBoundingClientRect().top < 0) {
      resultsRef.current.scrollIntoView({ block: "start" });
    }
    if (category === "services") {
      if (showServices) return;
      setServicesLoaded(false);
      setShowServices(true);
      setShowJobs(false);
      setPage(1);
      setServices([]);
      setHasMore(true);
    } else if (category === "jobs") {
      if (showJobs) return;
      setJobsLoaded(false);
      setShowJobs(true);
      setShowServices(false);
      setJobPage(1);
      setJobs([]);
      setJobHasMore(true);
    } else {
      setShowServices(false);
      setShowJobs(false);
      setPage(1);
      setJobPage(1);
    }
  };

  // Infinite scroll for services and jobs
  useEffect(() => {
    if (!showServices && !showJobs) return;

    let ticking = false;

    const handleScroll = () => {
      if (ticking) return;
      ticking = true;

      requestAnimationFrame(() => {
        if (
          window.innerHeight + document.documentElement.scrollTop + 600 >=
          document.documentElement.scrollHeight &&
          ((showServices && !loadingServices && hasMore) ||
            (showJobs && !loadingJobs && jobHasMore))
        ) {
          if (showServices) {
            setPage((prev) => prev + 1);
          } else if (showJobs) {
            setJobPage((prev) => prev + 1);
          }
        }
        ticking = false;
      });
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, [
    showServices,
    showJobs,
    loadingServices,
    loadingJobs,
    hasMore,
    jobHasMore,
  ]);

  // Infinite scroll for products by category
  useEffect(() => {
    if (showServices || showJobs || filteredProducts.length === 0) return;

    let ticking = false;
    let debounceTimer = null;

    const handleScroll = () => {
      if (ticking) return;
      ticking = true;

      // Clear any existing debounce timer
      if (debounceTimer) {
        clearTimeout(debounceTimer);
      }

      requestAnimationFrame(() => {
        // Add debounce to prevent rapid-fire calls
        filteredProducts.forEach((categoryData) => {
          const categoryRef = categoryRefs.current[categoryData.category];
          if (!categoryRef) return;

          const rect = categoryRef.getBoundingClientRect();
          const threshold = 800; // Trigger when 800px away from bottom of category section

          // Check if we're near the bottom of this category section
          if (
            rect.bottom <= window.innerHeight + threshold &&
            rect.bottom > 0 &&
            productHasMore[categoryData.category] &&
            !loadingMoreProducts[categoryData.category] &&
            !fetchingRef.current[categoryData.category]
          ) {
            fetchMoreProducts(categoryData.category);
          }
        });

        ticking = false;
      });
    };

    window.addEventListener("scroll", handleScroll);
    return () => {
      window.removeEventListener("scroll", handleScroll);
      if (debounceTimer) {
        clearTimeout(debounceTimer);
      }
    };
  }, [
    showServices,
    showJobs,
    filteredProducts,
    productHasMore,
    loadingMoreProducts,
  ]);

  useEffect(() => {
    if (showServices) {
      fetchServices(page);
    }
  }, [page, showServices]);

  useEffect(() => {
    if (showJobs) {
      fetchJobs(jobPage);
    }
  }, [jobPage, showJobs]);

  const filterProducts = (categoryName) => {
    if (categoryName === "All") {
      setProductCategory("All");
      setFilteredProducts(products);
    } else {
      const filtered = products.filter(
        (prod) => prod.category === categoryName
      );
      setProductCategory(categoryName);
      setFilteredProducts(filtered);
    }
  };

  const handleSearchProduct = async () => {
    setLoading(true);

    try {
      const res = await axios.get(
        `${BASE_URL}/users/home-screen-searched-products?name=${searchQuery}&category=&subCategory=&page=${paginationNum}`
      );
      setLoading(false);
      setFilterModal(false);
      setProducts(res?.data?.data);
      setFilteredProducts(res?.data?.data);
    } catch (error) {
      console.log("home screen products err >>>>", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, [paginationNum, applyFilter]);

  const handleFilterModal = () => {
    setFilterModal(!FilterModal);
  };

  const showProducts = !showServices && !showJobs;
  const view = showServices ? "services" : showJobs ? "jobs" : "products";
  const grid =
    "grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5";
  const wideGrid = "grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-5 xl:grid-cols-3";
  const categoryItems = [{ name: "All" }, ...(categories || [])].map(
    (category) => ({ key: category?.name || "All", label: category?.name })
  );

  const paginated = (type, title, items, loadingItems, ready, hasMoreItems, renderItem) => {
    const layout = type === "job" ? wideGrid : grid;
    return (
      <div className="enter">
        <h2 className="section-title mb-4 mt-8">{title}</h2>
        {items.length > 0 || loadingItems || !ready ? (
          <div className={layout}>
            {items.map(renderItem)}
            {(loadingItems || (!ready && !items.length)) && (
              <SkeletonCards type={type} count={items.length ? 4 : 8} />
            )}
          </div>
        ) : (
          <p className="surface p-10 text-center text-muted">
            Nothing posted here yet. Check back soon.
          </p>
        )}
        {!hasMoreItems && items.length > 0 && (
          <p className="my-8 text-center text-sm text-muted">
            You’ve reached the end.
          </p>
        )}
      </div>
    );
  };

  return (
    <div className="min-h-[70vh] w-full">
      {featured}

      {/* Browse bar: stays under the header while scrolling. */}
      <div className="sticky top-0 z-30 mt-4 max-lg:-mx-4 max-lg:bg-canvas/95 max-lg:px-4 max-lg:py-2 max-lg:backdrop-blur-xl lg:top-[88px] lg:mt-6">
        {/* Phones: switch listing type and open filters. */}
        <div className="flex items-center gap-2 lg:hidden">
          <div className="min-w-0 flex-1 rounded-full bg-white p-1 ring-1 ring-line">
            <SlidingTabs
              label="Listing type"
              value={view}
              onChange={handleShowServices}
              className="w-full [&>button]:flex-1"
              itemClassName="py-2.5"
              items={[
                { key: "products", label: "Products" },
                { key: "services", label: "Services" },
                { key: "jobs", label: "Jobs" },
              ]}
            />
          </div>
          <button
            type="button"
            onClick={handleFilterModal}
            aria-label="Filters"
            className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-white text-lg text-brand-deep ring-1 ring-line"
          >
            <FiSliders />
          </button>
        </div>
        <div
          className={`glass flex items-center gap-4 rounded-full p-2 shadow-card max-lg:mt-2 max-lg:!border-0 max-lg:!bg-transparent max-lg:p-0 max-lg:!shadow-none max-lg:!backdrop-blur-none ${
            showProducts ? "" : "max-lg:hidden"
          }`}
        >
          <div className="hidden shrink-0 rounded-full bg-canvas p-1 lg:block">
            <SlidingTabs
              label="Listing type"
              value={view}
              onChange={handleShowServices}
              itemClassName="px-6 py-2.5"
              items={[
                { key: "products", label: "Products" },
                { key: "services", label: "Services" },
                { key: "jobs", label: "Jobs" },
              ]}
            />
          </div>
          {showProducts ? (
            <>
              <SlidingTabs
                scroll
                label="Category"
                value={productCategory}
                onChange={handleCategoryClick}
                items={categoryItems}
                className="gap-1"
              />
              {!loadingCategories && (
                <Link to={`/home/categories/`} className="chip hidden !text-brand-deep md:inline-flex">
                  All categories
                </Link>
              )}
            </>
          ) : (
            <span className="flex-1" />
          )}
          <button
            type="button"
            onClick={() => handleFilterModal()}
            className="btn-secondary hidden shrink-0 !py-3 lg:inline-flex"
          >
            <FiSliders /> Filters
          </button>
        </div>
      </div>

      <div ref={resultsRef} className="scroll-mt-44">
        {showServices ? (
          paginated("product", "Services", services, loadingServices, servicesLoaded, hasMore, (service, index) => (
            <ServiceCard service={service} key={index} />
          ))
        ) : showJobs ? (
          paginated("job", "Jobs", jobs, loadingJobs, jobsLoaded, jobHasMore, (job, index) => (
            <JobCard job={job} key={index} onLike={handleJobLike} />
          ))
        ) : loading ? (
          <SkeletonGrid count={10} className={`mt-8 ${grid}`} />
        ) : filteredProducts.length > 0 ? (
          <div className="enter" key={productCategory}>
            {filteredProducts.map((productList, index) => {
              const productItems = Array.isArray(productList?.products)
                ? productList.products
                : [];
              const name = productList?.category;

              return (
                <Fragment key={name || index}>
                  <section
                    className="mt-4 sm:mt-10"
                    ref={(el) => {
                      if (name) categoryRefs.current[name] = el;
                    }}
                  >
                    {name !== "All" && (
                      <div className="mb-4 flex items-end justify-between gap-4">
                        <h2 className="section-title">{name}</h2>
                        {productCategory === "All" && (
                          <button
                            type="button"
                            onClick={() => handleCategoryClick(name)}
                            className="inline-flex shrink-0 items-center gap-1.5 text-sm font-bold text-brand-deep hover:underline"
                          >
                            See all <span className="max-sm:hidden">in {name}</span> <FiArrowRight />
                          </button>
                        )}
                      </div>
                    )}
                    <div
                      className={`${grid} ${
                        name !== "All" && productCategory === "All" ? "rail" : ""
                      }`}
                    >
                      {productItems.map((product, i) => (
                        <Fragment
                          key={
                            product?.id ||
                            product?._id ||
                            `${product?.name}-${product?.category}-${i}`
                          }
                        >
                          <ProductCard product={product} />
                          {/* One selling prompt, a couple of rows into the first section. */}
                          {index === 0 && promo && i === Math.min(9, productItems.length - 1) && (
                            <div className="col-span-full max-lg:hidden">{promo}</div>
                          )}
                        </Fragment>
                      ))}
                      {loadingMoreProducts[name] && <SkeletonCards count={4} />}
                    </div>

                    {productHasMore[name] === false && productItems.length > 0 && (
                      <p className="my-8 text-center text-sm text-muted">
                        You’ve reached the end of this section.
                      </p>
                    )}
                  </section>
                </Fragment>
              );
            })}
          </div>
        ) : (
          <div className="surface mt-8 p-12 text-center">
            <p className="text-lg font-bold">Nothing in this category yet</p>
            <p className="mt-1 text-sm text-muted">Pick another category, or be the first to list here.</p>
          </div>
        )}
      </div>
      <FilterProductModal
        applyFilter={applyFilter}
        onclick={handleFilterModal}
        setApplyFilter={setApplyFilter}
        setCurrentAddress={setCurrentAddress}
        setLat={setLat}
        FilterModal={FilterModal}
        setState={setState}
        setMile={setMile}
        setCity={setCity}
      />
    </div>
  );
};

export default ProductList;
