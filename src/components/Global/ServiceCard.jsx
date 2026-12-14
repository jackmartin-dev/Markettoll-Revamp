import React, { useState } from "react";
import { FiHeart } from "react-icons/fi";
import { useNavigate } from "react-router-dom";
import ProductRating from "./ProductRating";
import { HoverImages } from "../ui/SmartImage";
import { money } from "../ui/listing";

const ServiceCard = ({ service }) => {
  const navigate = useNavigate();
  const [isLiked, setIsLiked] = useState(false);

  const productAvgRating =
    (service?.avgRating?.oneStar * 1 +
      service?.avgRating?.twoStar * 2 +
      service?.avgRating?.threeStar * 3 +
      service?.avgRating?.fourStar * 4 +
      service?.avgRating?.fiveStar * 5) /
    (service?.avgRating?.oneStar +
      service?.avgRating?.twoStar +
      service?.avgRating?.threeStar +
      service?.avgRating?.fourStar +
      service?.avgRating?.fiveStar);
  const safeAvgRating = isNaN(productAvgRating) ? 0 : productAvgRating;

  const handleNavigateToProductDetails = () => {
    navigate(`/services/${service?._id}`);
  };

  const handleLikeClick = (e) => {
    e.stopPropagation();
    setIsLiked(!isLiked);
  };

  const reviewCount =
    service?.avgRating?.oneStar +
      service?.avgRating?.twoStar +
      service?.avgRating?.threeStar +
      service?.avgRating?.fourStar +
      service?.avgRating?.fiveStar || 0;

  return (
    <article
      className="group flex h-full cursor-pointer flex-col rounded-2xl bg-white p-1.5 ring-1 ring-line sm:p-2"
      onClick={handleNavigateToProductDetails}
    >
      <div className="relative aspect-square w-full">
        <div className="relative h-full w-full overflow-hidden rounded-xl bg-canvas">
          <HoverImages images={service?.images} />
        </div>
        <span className="notch">
          <span className="text-base font-black leading-none tracking-tight text-brand-deep sm:text-[21px]">
            ${money(service?.price)}
          </span>
        </span>
        <button
          type="button"
          onClick={handleLikeClick}
          aria-label={isLiked ? "Unlike service" : "Like service"}
          aria-pressed={isLiked}
          className="glass absolute right-3 top-3 z-10 grid h-10 w-10 place-items-center rounded-full text-lg shadow-sm transition hover:scale-110 active:scale-95"
        >
          <FiHeart className={isLiked ? "fill-sale text-sale" : "text-ink"} />
        </button>
      </div>

      <div className="flex flex-1 flex-col px-1.5 pb-1 pt-2 sm:px-2.5 sm:pb-2 sm:pt-3">
        <button type="button" className="text-left">
          <h3 className="line-clamp-2 text-[13px] font-bold leading-snug text-ink sm:text-[15px]">
            {service?.name}
          </h3>
        </button>
        <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-muted">
          {service?.description || "Professional service"}
        </p>
        <div className="mt-auto flex items-center justify-end gap-1.5 pt-3 text-xs">
          {reviewCount > 0 ? (
            <>
              <ProductRating productAvgRating={safeAvgRating} />
              <span className="text-muted">({reviewCount})</span>
            </>
          ) : (
            <span className="font-medium text-muted">No reviews yet</span>
          )}
        </div>
      </div>
    </article>
  );
};

export default ServiceCard;
