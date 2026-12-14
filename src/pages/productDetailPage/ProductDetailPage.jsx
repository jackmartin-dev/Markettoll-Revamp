import React, { useEffect } from "react";
import { useParams } from "react-router-dom";
import ProductDetails from "../../components/ProductDetailPage/ProductDetails";

const ProductDetailPage = () => {
  const { productId } = useParams();

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [productId]);

  return (
    <div className="flex flex-1 flex-col bg-white">
      <ProductDetails key={productId} />
    </div>
  );
};

export default ProductDetailPage;
