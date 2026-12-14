import { useContext } from "react";
import { IoIosStar } from "react-icons/io";
import { MdVerified } from "react-icons/md";
import { useNavigate } from "react-router-dom";
import { ratingOf } from "../ui/listing";
import { askLogin } from "../ui/loginPrompt";
import { AuthContext } from "../../context/authContext";

const ProductSeller = ({ productData }) => {
  const navigate = useNavigate();
  const { user } = useContext(AuthContext);
  const handleNavigateToSellerProfile = () => {
    if (!user) return askLogin("see this seller's profile");
    navigate(`/seller-profile/${productData?.seller}`, {
      state: { from: window.location.href },
    });
  };

  const { count, average } = ratingOf(productData?.avgRating);
  const seller = productData?.sellerDetails;

  return (
    <div className="flex items-center gap-4 py-5">
      <img
        src={seller?.profileImage || "/placeholder-profile-icon.png"}
        alt=""
        className="h-14 w-14 shrink-0 rounded-full bg-canvas object-cover"
      />
      <div className="min-w-0 flex-1">
        <p className="text-xs text-muted">Sold by</p>
        <p className="flex items-center gap-1.5 text-base font-bold">
          <span className="truncate">{seller?.name}</span>
          {seller?.identityVerified && (
            <MdVerified className="shrink-0 text-brand" title="Verified seller" />
          )}
        </p>
        {count > 0 && (
          <p className="flex items-center gap-1 text-xs font-bold">
            <IoIosStar className="text-amber-400" />
            {average.toFixed(1)}
          </p>
        )}
      </div>
      <button
        type="button"
        onClick={handleNavigateToSellerProfile}
        className="btn h-11 border border-line hover:border-ink"
      >
        View profile
      </button>
    </div>
  );
};

export default ProductSeller;
