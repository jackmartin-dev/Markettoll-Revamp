import React from "react";
import { IoIosStar } from "react-icons/io";

const ProductReviewCard = ({ review }) => {
  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const options = {
      day: "2-digit",
      month: "short",
      year: "numeric",
    };
    return new Intl.DateTimeFormat("en-GB", options).format(date);
  };

  const renderStars = (rating) => {
    const totalStars = 5;
    const filledStars = Math.floor(rating);
    const emptyStars = totalStars - filledStars;

    return (
      <>
        {[...Array(filledStars)].map((_, index) => (
          <IoIosStar
            key={`filled-${index}`}
            className="text-yellow-400 text-xl"
          />
        ))}
        {[...Array(emptyStars)].map((_, index) => (
          <IoIosStar key={`empty-${index}`} className="text-gray-300 text-xl" />
        ))}
      </>
    );
  };

  return (
    <div className="border-t border-line py-4">
      <div className="flex items-center gap-3">
        <img
          src={review?.reviewer?.profileImage}
          alt=""
          className="h-9 w-9 rounded-full bg-canvas object-cover"
        />
        <div>
          <p className="text-sm font-bold">{review?.reviewer?.name}</p>
          <p className="text-xs text-muted">{formatDate(review?.createdAt)}</p>
        </div>
      </div>
      <div className="mt-2 flex items-center gap-0.5">
        {renderStars(review?.rating)}
      </div>
      <p className="mt-1 text-sm leading-relaxed text-muted">
        {review?.description?.substring(0, 200)}
      </p>
    </div>
  );
};

export default ProductReviewCard;
