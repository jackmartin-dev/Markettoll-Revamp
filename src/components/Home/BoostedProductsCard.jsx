import { useEffect, useState } from "react";
import axios from "axios";
import { BASE_URL } from "../../api/api";
import { useNavigate } from "react-router-dom";
import { FiArrowRight, FiArrowUpRight, FiAward } from "react-icons/fi";
import { HoverImages } from "../ui/SmartImage";
import Stars from "../ui/Stars";
import { money, ratingOf } from "../ui/listing";

const priceOf = (item) => {
  const pricing = item?.pricing;
  const original = Number(pricing?.originalPrice ?? item?.price ?? 0);
  const discounted = Number(pricing?.discountedPrice ?? original);
  const hasDiscount = Boolean(pricing?.discount) || discounted < original;
  const percent =
    pricing?.discount?.type?.toUpperCase() === "PERCENTAGE" ? pricing?.discount?.value : null;
  const amount = pricing?.discountAmount || pricing?.discount?.value;
  return {
    final: hasDiscount ? discounted : Number(item?.price ?? original),
    original,
    hasDiscount,
    label: percent ? `${percent}% off` : amount ? `$${amount} off` : "Sale",
  };
};

/**
 * Featured products: a light band that runs by itself. Each card is a photo with
 * a round bite taken out of its corner for the open button, the price riding
 * its lower edge like a tag, and every other card sits lower so the row rolls
 * like a wave. A big frosted "FEATURED" is set behind the cards.
 */
export default function BoostedProducts() {
  const navigate = useNavigate();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let alive = true;
    setLoading(true);
    axios
      .get(`${BASE_URL}/users/get-boosted-products`)
      .then((res) => alive && setItems(res?.data?.data || []))
      .catch((error) => console.error(error))
      .finally(() => alive && setLoading(false));
    return () => {
      alive = false;
    };
  }, []);

  if (loading && !items.length) return <div className="shimmer h-[460px] w-full rounded-3xl" />;
  if (!items.length) return null;

  const count = items.length;

  return (
    <section
      aria-labelledby="boosted-title"
      className="boosted relative overflow-hidden rounded-3xl bg-gradient-to-br from-brand-soft via-white to-brand-soft/70 py-4 text-ink shadow-lift ring-1 ring-line lg:rounded-[32px] lg:py-6"
    >
      {/* A big, soft word behind the cards. */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-[56px] -translate-x-1/2 select-none whitespace-nowrap text-[21.5vw] font-black uppercase leading-[0.8] tracking-tighter text-brand/[0.13] lg:top-[80px] lg:text-[232px]"
      >
        Featured
      </span>

      <div className="relative z-20 flex items-center justify-between gap-3 px-4 lg:px-8">
        <h2
          id="boosted-title"
          className="flex items-center gap-2 whitespace-nowrap text-lg font-black tracking-tight lg:gap-3 lg:text-2xl"
        >
          <span className="relative grid h-8 w-8 shrink-0 place-items-center overflow-hidden rounded-full bg-gradient-to-br from-brand to-brand-deep text-white shadow-[0_8px_18px_-8px_rgba(0,61,172,0.8)] lg:h-10 lg:w-10">
            <FiAward className="text-base lg:text-xl" />
            <span aria-hidden="true" className="featured-sheen pointer-events-none absolute inset-y-0 -left-1/3 w-1/3 -skew-x-12 bg-gradient-to-r from-transparent via-white/40 to-transparent" />
          </span>
          Featured products
        </h2>
        <button
          type="button"
          onClick={() => navigate("/all-boosted")}
          className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap text-sm font-bold text-brand-deep hover:underline"
        >
          See all <FiArrowRight />
        </button>
      </div>

      <div className="marquee-wrapper relative z-10 mt-12 [mask-image:linear-gradient(to_right,transparent,black_4%,black_96%,transparent)] lg:mt-24">
        <div className="marquee items-start pb-6 lg:pb-10" style={{ animationDuration: `${Math.max(40, count * 5)}s` }}>
          {[...items, ...items].map((item, index) => {
            const { final, original, hasDiscount, label } = priceOf(item);
            const { average, count: reviews } = ratingOf(item?.avgRating);
            const copy = index >= count;
            const stock = Number(item?.quantity ?? 0);

            return (
              <button
                type="button"
                onClick={() => navigate(`/products/${item?._id}`)}
                key={index}
                tabIndex={copy ? -1 : 0}
                aria-hidden={copy}
                aria-label={`View ${item?.name}`}
                className={`group mx-1.5 w-[150px] shrink-0 text-left transition duration-300 hover:-translate-y-1.5 motion-reduce:transform-none lg:mx-2.5 lg:w-[228px] ${
                  index % 2 ? "mt-8 lg:mt-10" : ""
                }`}
              >
                <span className="relative block">
                  {/* Photo, with a round bite out of the top-right corner. */}
                  <span className="block drop-shadow-[0_20px_22px_rgba(0,36,104,0.28)]">
                    <span className="relative block aspect-[4/5] overflow-hidden rounded-[28px] bg-white [mask-image:radial-gradient(circle_26px_at_calc(100%_-_28px)_28px,transparent_98%,#000_100%)]">
                      <span className="absolute inset-0 block transition-transform duration-700 group-hover:scale-105 motion-reduce:transform-none">
                        <HoverImages images={item?.images} />
                      </span>
                      <span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-2/5 bg-gradient-to-t from-brand-night/75 to-transparent" />
                      <span className="absolute inset-x-2.5 bottom-6 block text-white lg:inset-x-3">
                        <span className="block truncate text-[13px] font-bold lg:text-[15px]" title={item?.name}>
                          {item?.name}
                        </span>
                      </span>
                    </span>
                  </span>

                  {/* Opens the product; sits inside the bite. */}
                  <span className="absolute right-2 top-2 grid h-9 w-9 lg:h-10 lg:w-10 place-items-center rounded-full bg-gradient-to-br from-brand to-brand-deep text-lg text-white shadow-[0_8px_16px_-6px_rgba(0,61,172,0.8)] transition group-hover:scale-110 group-hover:rotate-12">
                    <FiArrowUpRight />
                  </span>

                  {hasDiscount && (
                    <span className="absolute left-3 top-3 rounded-full bg-sale px-2.5 py-1 text-[11px] font-black text-white shadow-md">
                      {label}
                    </span>
                  )}

                  {/* Price tag riding the lower edge. */}
                  <span className="absolute -bottom-3.5 left-3 flex items-baseline gap-1.5 rounded-full bg-white py-1.5 pl-3.5 pr-3 shadow-[0_10px_18px_-8px_rgba(0,36,104,0.45)] ring-1 ring-line">
                    <span className="text-base font-black leading-none tracking-tight text-brand-deep lg:text-lg">${money(final)}</span>
                    {hasDiscount && <span className="text-[11px] text-muted line-through">${money(original)}</span>}
                  </span>
                </span>

                <span className="mt-6 flex items-center gap-1.5 px-1.5 text-[13px]">
                  <Stars average={average} className="text-[15px]" base="text-slate-300" fill="text-amber-400" />
                  <span className="font-bold tabular-nums text-ink">
                    {reviews > 0 ? average.toFixed(1) : "New"}
                  </span>
                  {reviews > 0 && <span className="font-medium text-muted">({reviews})</span>}
                </span>
                <span className="mt-0.5 flex items-center gap-1.5 px-1.5 text-xs font-medium text-muted">
                  {item?.fulfillmentMethod?.selfPickup ? "Pickup" : "Delivery"}
                  <span aria-hidden="true">·</span>
                  {stock > 0 ? `${stock} in stock` : "Out of stock"}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
