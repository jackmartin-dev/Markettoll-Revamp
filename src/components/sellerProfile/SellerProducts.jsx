import React, { useContext, useEffect, useState } from "react";
import ProductCard from "../Global/ProductCard";
import axios from "axios";
import { BASE_URL } from "../../api/api";
import { AuthContext } from "../../context/authContext";
import { useParams } from "react-router-dom";
import { FiBox } from "react-icons/fi";
import { SkeletonGrid } from "../ui/Skeletons";
import EmptyState from "../ui/EmptyState";

const SellerProducts = () => {
  const [myProducts, setMyProducts] = useState([]);
  const { user } = useContext(AuthContext);
  const { sellerId } = useParams();
  const [loading, setLoading] = useState(false);

  const fetchMyProducts = async () => {
    setLoading(true);
    try {
      const res = await axios.get(
        `${BASE_URL}/users/seller-products/${sellerId}?page=1`,
        {
          headers: {
            Authorization: `Bearer ${user?.token}`,
          },
        }
      );
      setMyProducts(res?.data?.data);
    } catch (error) {
      console.log(
        "error while fetching products >>>",
        error?.response?.data?.message
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMyProducts();
  }, []);

  const grid = "mt-6 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3 xl:grid-cols-4";

  if (loading) {
    return <SkeletonGrid count={8} className={grid} />;
  }
  if (!myProducts?.length) {
    return <EmptyState icon={FiBox} title="No products yet" text="This seller hasn't listed any products." />;
  }
  return (
    <div className={grid}>
      {myProducts.map((product, index) => (
        <ProductCard product={product} key={product?._id || index} />
      ))}
    </div>
  );
};

export default SellerProducts;
