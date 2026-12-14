import React, { useContext, useEffect, useState } from "react";
import ProductCard from "../Global/ProductCard";
import axios from "axios";
import { BASE_URL } from "../../api/api";
import { AuthContext } from "../../context/authContext";
import { SkeletonGrid } from "../ui/Skeletons";
import { useLocation } from "react-router-dom";

const MyProductsList = ({ postType }) => {
  const [myProducts, setMyProducts] = useState([]);
  const { user } = useContext(AuthContext);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  
  const fetchMyProducts = async () => {
    try {
      const res = await axios.get(
        postType  === "post"
          ? `${BASE_URL}/users/seller-products/${user?._id}?page=${page}`
          : `${BASE_URL}/users/products-boosted?page=${page}`,
        {
          headers: {
            Authorization: `Bearer ${user?.token}`,
          },
        }
      );
      setMyProducts(res?.data?.data);
    } catch (error) {
      console.log("my products err >>>>", error);
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    setLoading(true);
    fetchMyProducts();
  }, [postType]);

  if (loading) {
    return <SkeletonGrid count={8} className="mt-10 grid grid-cols-2 gap-3 sm:gap-6 lg:grid-cols-3 xl:grid-cols-4" />;
  }

  return (
    <div className="mt-10 w-full grid grid-cols-2 gap-3 sm:gap-6 lg:grid-cols-3 xl:grid-cols-4">
      {myProducts?.length > 0 ? (
        <>
          {myProducts?.map((product, index) => {
            return (
              <ProductCard
                product={product}
                key={index}
                fetchMyProducts={fetchMyProducts}
              />
            );
          })}
        </>
      ) : (
        <div className="w-full min-h-[50vh]">
          <h2 className="font-bold text-ink tracking-tight text-lg px-2 mt-10">
            No Products Found
          </h2>
        </div>
      )}
    </div>
  );
};

export default MyProductsList;
