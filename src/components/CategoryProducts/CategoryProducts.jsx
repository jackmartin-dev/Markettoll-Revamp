import { FiGrid } from "react-icons/fi";
import Hero from "../ui/Hero";
import { useContext, useEffect, useRef, useState } from "react";
import axios from "axios";
import { useLocation, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { AuthContext } from "../../context/authContext";
import { BASE_URL } from "../../api/api";
import ProductCard from "../Global/ProductCard";
import SlidingTabs from "../ui/SlidingTabs";
import { SkeletonCards } from "../ui/Skeletons";
import Select from "../ui/Select";

const grid = "grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5";

/** Paged results for one category / sub category; remounted when either changes. */
const Results = ({ category, subCategory, name, onTotal }) => {
  const { user } = useContext(AuthContext);
  const [products, setProducts] = useState([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [loading, setLoading] = useState(true);
  const sentinel = useRef(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    const options = user?.token ? { headers: { Authorization: `Bearer ${user.token}` } } : {};
    const url = `${BASE_URL}/users/home-screen-searched-products?name=${encodeURIComponent(
      name
    )}&category=${encodeURIComponent(category)}&subCategory=${encodeURIComponent(
      subCategory
    )}&page=${page}&limit=20`;

    axios
      .get(url, options)
      .then((res) => {
        if (cancelled) return;
        const data = res?.data?.data;
        const next = data?.products || [];
        setProducts((prev) => (page === 1 ? next : [...prev, ...next]));
        onTotal(data?.totalProducts);
        if (page >= (data?.totalPages || 1) || !next.length) setHasMore(false);
      })
      .catch((error) => {
        console.log("Error fetching products >>>>", error);
        if (!cancelled) setHasMore(false);
      })
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, [page]);

  useEffect(() => {
    if (loading || !hasMore) return;
    const observer = new IntersectionObserver(
      ([entry]) => entry.isIntersecting && setPage((p) => p + 1),
      { rootMargin: "900px" }
    );
    observer.observe(sentinel.current);
    return () => observer.disconnect();
  }, [loading, hasMore]);

  return (
    <>
      {products.length || loading ? (
        <div className={grid}>
          {products.map((product) => (
            <ProductCard product={product} key={product._id} />
          ))}
          {loading && <SkeletonCards count={products.length ? 5 : 10} />}
        </div>
      ) : (
        <p className="py-16 text-center text-muted">
          Nothing is listed here yet. Try another sub category.
        </p>
      )}
      <div ref={sentinel} />
      {!hasMore && products.length > 0 && (
        <p className="my-10 text-center text-sm text-muted">You’ve reached the end.</p>
      )}
    </>
  );
};

const CategoryProducts = () => {
  const params = useParams();
  const { user } = useContext(AuthContext);
  const [searchParams] = useSearchParams();
  const location = useLocation();
  const navigate = useNavigate();
  const [categories, setCategories] = useState([]);
  const [total, setTotal] = useState();

  const { category } = params;
  const subCategory = params.subCategory || searchParams.get("subCategory") || "";
  const name = searchParams.get("name") || "";
  const viewKey = `${category}|${subCategory}|${name}`;

  useEffect(() => {
    axios
      .get(`${BASE_URL}/users/product-categories`, {
        headers: { Authorization: `Bearer ${user?.token}` },
      })
      .then((res) => setCategories(res?.data?.data || []))
      .catch((error) => console.log("categories err >>>", error));
  }, []);

  useEffect(() => setTotal(undefined), [viewKey]);

  const current = categories.find((item) => item.name === category);
  const path = `/home/categories/${encodeURIComponent(category)}`;
  const subItems = [
    { key: "", label: "Everything" },
    ...(current?.subCategories || []).map((s) => ({ key: s.name, label: s.name })),
  ];

  const pick = (key) =>
    navigate(key ? `${path}?subCategory=${encodeURIComponent(key)}` : path, {
      replace: true,
      state: location.state,
    });

  return (
    <div className="flex flex-1 flex-col">
      <Hero
        title={subCategory || category}
        subtitle={
          total === undefined
            ? "Loading items"
            : `${total.toLocaleString("en-US")} ${total === 1 ? "item" : "items"}`
        }
        Icon={FiGrid}
      />
      <div className="page-sheet">
        <div className="shell min-h-[70vh] pb-6 lg:pt-6">
      <label className="flex items-center gap-3 text-sm font-bold lg:justify-end">
        <span className="max-lg:sr-only">Category</span>
        <Select
          className="lg:!w-64"
          value={category}
          onChange={(e) => navigate(`/home/categories/${encodeURIComponent(e.target.value)}`)}
        >
          {!current && <option value={category}>{category}</option>}
          {categories.map((item) => (
            <option key={item.name} value={item.name}>
              {item.name}
            </option>
          ))}
        </Select>
      </label>

      <div className="sticky top-0 z-20 -mx-1 mb-4 mt-3 lg:z-30 lg:mb-6 lg:mt-4 flex border-b border-line bg-canvas/95 px-1 py-3 backdrop-blur lg:top-20">
        <SlidingTabs
          scroll
          label="Sub category"
          value={subCategory}
          onChange={pick}
          items={subItems}
          className="gap-1"
        />
      </div>

      <Results
        key={viewKey}
        category={category}
        subCategory={subCategory}
        name={name}
        onTotal={setTotal}
      />
        </div>
      </div>
    </div>
  );
};

export default CategoryProducts;
