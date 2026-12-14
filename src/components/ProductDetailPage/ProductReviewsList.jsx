import React, { useContext, useEffect, useState } from "react";
import ProductReviewCard from "./ProductReviewCard";
import { IoIosStar } from "react-icons/io";
import { useParams } from "react-router-dom";
import axios from "axios";
import { BASE_URL } from "../../api/api";
import { AuthContext } from "../../context/authContext";
import { ratingOf } from "../ui/listing";

const ProductReviewsList = ({ avgRating }) => {
  const { productId } = useParams();
  const [productReviews, setProductReviews] = useState([]);
  const { user } = useContext(AuthContext);

  const fetchProductReviews = async () => {
    try {
      const res = await axios.get(
        `${BASE_URL}/users/product-reviews/${productId}`,
        {
          headers: {
            Authorization: `Bearer ${user?.token}`,
          },
        }
      );
      setProductReviews(res?.data?.data || []);
    } catch (error) {
      console.log("product reviews err >>>", error);
    }
  };

  useEffect(() => {
    fetchProductReviews();
  }, []);

  const { counts, count, average } = ratingOf(avgRating);

  if (!count && !productReviews.length) {
    return (
      <p className="text-muted">
        No reviews yet. Buyers can rate this item after their order.
      </p>
    );
  }

  return (
    <div className="grid gap-10 xl:grid-cols-[260px_1fr]">
      <div>
        <p className="text-6xl font-black tracking-tight">{average.toFixed(1)}</p>
        <div className="mt-2 flex gap-0.5 text-xl">
          {[1, 2, 3, 4, 5].map((star) => (
            <IoIosStar
              key={star}
              className={average >= star - 0.25 ? "text-amber-400" : "text-slate-200"}
            />
          ))}
        </div>
        <p className="mt-1 text-sm text-muted">
          {count} {count === 1 ? "rating" : "ratings"}
        </p>
        <div className="mt-5 space-y-2">
          {[5, 4, 3, 2, 1].map((star) => (
            <div key={star} className="flex items-center gap-3 text-xs">
              <span className="w-3 font-bold">{star}</span>
              <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-canvas">
                <span
                  className="block h-full bg-amber-400"
                  style={{ width: `${count ? (counts[star - 1] / count) * 100 : 0}%` }}
                />
              </span>
              <span className="w-6 text-right text-muted">{counts[star - 1]}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="divide-y divide-line">
        {productReviews.map((review, index) => (
          <ProductReviewCard key={index} review={review} />
        ))}
      </div>
    </div>
  );
};

export default ProductReviewsList;
