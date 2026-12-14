import { useContext, useEffect, useState } from "react";
import axios from "axios";
import { AuthContext } from "../../context/authContext";
import { BASE_URL } from "../../api/api";
import { Airplane } from "../../assets/export";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { FiArrowRight } from "react-icons/fi";
import ProductRating from "../Global/ProductRating";
import { HoverImages } from "../ui/SmartImage";
import { money } from "../ui/listing";
import { askLogin } from "../ui/loginPrompt";
import { confirmUnsave } from "../ui/confirm";

export default function BoostedProducts() {
  const navigate = useNavigate();
  const { user } = useContext(AuthContext);

  const [myProducts, setMyProducts] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchMyProducts = async () => {
    setLoading(true);
    try {
      const res = await axios.get(`${BASE_URL}/users/get-boosted-products`);
      setMyProducts(res?.data?.data || []);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMyProducts();
  }, []);

  const handleAddToFavorite = async (item) => {
    if (!user?.token) return askLogin("save this to your favourites");
    try {
      await axios.post(
        `${BASE_URL}/users/wishlist-product/${item?._id}`,
        {},
        { headers: { Authorization: `Bearer ${user?.token}` } }
      );
      fetchMyProducts();
      toast.success("Added to wishlist");
    } catch (error) {
      toast.error(error?.response?.data?.message || "Error adding favorite");
    }
  };

  const handleRemoveFromFavorite = async (item) => {
    if (!user?.token) return askLogin("save this to your favourites");
    if (!(await confirmUnsave())) return;
    try {
      await axios.delete(`${BASE_URL}/users/wishlist-product/${item?._id}`, {
        headers: { Authorization: `Bearer ${user?.token}` },
      });
      fetchMyProducts();
      toast.success("Removed from wishlist");
    } catch (error) {
      toast.error(error?.response?.data?.message || "Error removing favorite");
    }
  };

  if (loading && !myProducts.length) {
    return <div className="shimmer h-[420px] w-full rounded-3xl" />;
  }

  if (!myProducts.length) return null;

  const ratingOf = (item) => {
    const r = item?.avgRating;
    const count =
      r?.oneStar + r?.twoStar + r?.threeStar + r?.fourStar + r?.fiveStar;
    const total =
      r?.oneStar +
      r?.twoStar * 2 +
      r?.threeStar * 3 +
      r?.fourStar * 4 +
      r?.fiveStar * 5;
    return count > 0 ? total / count : 0;
  };

  return (
    <section
      aria-labelledby="boosted-title"
      className="boosted relative overflow-hidden rounded-3xl bg-gradient-to-br from-brand-night via-brand-deep to-brand py-4 text-white shadow-lift lg:rounded-[32px] lg:py-7"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 -top-40 h-96 w-96 rounded-full bg-brand/60 blur-3xl"
      />
      <div className="relative flex items-center justify-between gap-3 px-4 lg:px-8">
        <h2
          id="boosted-title"
          className="flex items-center gap-2 text-lg font-black tracking-tight lg:gap-3 lg:text-[32px]"
        >
          Boosted products
          <img src={Airplane} className="h-6 w-6 lg:h-8 lg:w-8" alt="" />
          <span className="hidden text-sm font-medium tracking-normal text-white/70 xl:inline">
            Promoted by sellers right now
          </span>
        </h2>
        <button
          type="button"
          onClick={() => navigate("/all-boosted")}
          className="btn border border-white/25 bg-white/10 text-white backdrop-blur hover:bg-white hover:text-brand-deep"
        >
          See all <FiArrowRight />
        </button>
      </div>

      <div className="marquee-wrapper relative mt-6 [mask-image:linear-gradient(to_right,transparent,black_3%,black_97%,transparent)]">
        <div className="marquee py-1">
              {[...myProducts, ...myProducts]?.map((item, index) => {
                const pricing = item?.pricing;
                const hasDiscount =
                  Boolean(pricing?.discount) ||
                  (pricing?.discountedPrice !== undefined &&
                    pricing?.originalPrice !== undefined &&
                    Number(pricing?.discountedPrice) <
                      Number(pricing?.originalPrice));

                const discountType =
                  pricing?.discount?.type?.toUpperCase() ||
                  (pricing?.discountAmount ? "FIXED_AMOUNT" : "");

                const discountBadgeLabel =
                  discountType === "PERCENTAGE"
                    ? `${
                        pricing?.discount?.value ||
                        Math.round(
                          ((Number(pricing?.originalPrice) -
                            Number(pricing?.discountedPrice)) /
                            Number(pricing?.originalPrice)) *
                            100
                        )
                      }% OFF`
                    : pricing?.discountAmount || pricing?.discount?.value
                    ? `$${
                        pricing?.discountAmount || pricing?.discount?.value
                      } OFF`
                    : "";

                const originalPrice =
                  pricing?.originalPrice !== undefined
                    ? Number(pricing.originalPrice)
                    : Number(item?.price || 0);

                const finalPrice = hasDiscount
                  ? Number(pricing?.discountedPrice)
                  : Number(item?.price || 0);

                return (
                  <button
                    type="button"
                    onClick={() => navigate(`/products/${item?._id}`)}
                    key={index}
                    tabIndex={index >= myProducts.length ? -1 : 0}
                    aria-hidden={index >= myProducts.length}
                    className="group mx-2.5 w-[256px] shrink-0 rounded-3xl border border-white/20 bg-white/10 p-2.5 text-left backdrop-blur-md transition hover:-translate-y-1 hover:bg-white/20 motion-reduce:transform-none"
                  >
                    <span className="relative block aspect-square overflow-hidden rounded-3xl bg-white">
                      <HoverImages images={item?.images} />
                      {hasDiscount && discountBadgeLabel && (
                        <span className="absolute right-3 top-3 rounded-full bg-sale px-3 py-1 text-xs font-black text-white shadow-md">
                          {discountBadgeLabel}
                        </span>
                      )}
                      <span className="glass absolute bottom-3 left-3 rounded-full px-3 py-1 text-xs font-bold text-ink">
                        {item?.fulfillmentMethod?.selfPickup
                          ? "Pickup"
                          : "Delivery"}
                      </span>
                    </span>

                    <span className="block px-2 pb-1 pt-3">
                      <span className="flex items-center justify-between gap-2">
                        <span
                          className="truncate text-base font-bold"
                          title={item?.name}
                        >
                          {item?.name}
                        </span>
                        {ratingOf(item) > 0 && (
                          <span className="shrink-0 rounded-full bg-white px-2 py-0.5">
                          <ProductRating productAvgRating={ratingOf(item)} />
                        </span>
                        )}
                      </span>
                      <span className="mt-1.5 flex items-baseline gap-2">
                        <span className="text-xl font-black">
                          ${money(finalPrice)}
                        </span>
                        {hasDiscount && (
                          <span className="text-sm text-white/70 line-through">
                            ${money(originalPrice)}
                          </span>
                        )}
                      </span>
                      <span className="mt-1 block text-xs font-medium text-white/80">
                        {Number(item?.quantity ?? 0) > 0
                          ? `${item?.quantity} in stock`
                          : "Out of stock"}
                        {", "}
                        {item?.quantitySold ?? 0} sold
                      </span>
                    </span>
                  </button>
                );
              })}
        </div>
      </div>
    </section>
  );
}
