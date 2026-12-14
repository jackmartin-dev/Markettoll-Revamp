import { useLocation } from "react-router-dom";
import { useEffect, useState } from "react";
import axios from "axios";
import { SkeletonGrid } from "../ui/Skeletons";
import { BASE_URL } from "../../api/api";
import ProductCard from "../Global/ProductCard";
import ServiceCard from "../Global/ServiceCard";
import { toast } from "react-toastify";

const SearchProductList = () => {
  const location = useLocation();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchedService, setSearchedService] = useState([]);

  useEffect(() => {
    const fetchProducts = async () => {
      const query = new URLSearchParams(location.search);
      const searchQuery = query.get("name");
      const category = query.get("category");
      const subCategory = query.get("subCategory");
      const page = query.get("page");

      try {
        setLoading(true);
        const res = await axios.get(
          `${BASE_URL}/users/home-screen-searched-products?name=${searchQuery}&category=${
            category || ""
          }&subCategory=${subCategory || ""}&page=${page || 1}`
        );
        const serviceRes = await axios.get(
          `${BASE_URL}/users/home-screen-searched-services?name=${searchQuery}&page=${
            page || 1
          }`
        );
        setSearchedService(serviceRes?.data?.data || []);
        setProducts(res.data?.data?.products || []);
        // console.log("searched products >>>", res?.data);
      } catch (error) {
        console.error("Error fetching products:", error);
        toast.error(error?.response?.data?.message || "Something went wrong.");
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, [location.search]);

  const grid =
    "grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3 xl:grid-cols-4";
  const nothingFound = !products.length && !searchedService?.length;

  if (loading) {
    return (
      <div className="shell min-h-[70vh] py-6">
        <SkeletonGrid className={grid} />
      </div>
    );
  }

  return (
    <div className="shell min-h-[70vh] py-6">
      {nothingFound && (
        <p className="surface p-10 text-center text-muted">
          Nothing matched your search. Try a different word.
        </p>
      )}
      {products.length > 0 && (
        <div className={grid}>
          {products.map((product, index) => (
            <ProductCard product={product} key={index} />
          ))}
        </div>
      )}
      {searchedService?.length > 0 && (
        <>
          <h2 className="section-title mb-4 mt-10">Services</h2>
          <div className={grid}>
            {searchedService.map((service, index) => (
              <ServiceCard service={service} key={index} />
            ))}
          </div>
        </>
      )}
    </div>
  );
};

export default SearchProductList;
