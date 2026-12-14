import { IoIosStar } from "react-icons/io";

const ProductRating = ({ productAvgRating }) => {
  return (
    <span className="flex shrink-0 items-center gap-1">
      <IoIosStar
        className={`text-base ${
          productAvgRating > 0 ? "text-amber-400" : "text-slate-300"
        }`}
      />
      <span className="text-sm font-bold text-ink">
        {productAvgRating?.toFixed(1)}
      </span>
    </span>
  );
};

export default ProductRating;
