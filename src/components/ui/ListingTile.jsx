import { MdVerified } from "react-icons/md";
import Stars from "./Stars";
import { HoverImages } from "./SmartImage";
import { money, ratingOf } from "./listing";

const priceOf = (product) => {
  const pricing = product?.pricing;
  const original = Number(pricing?.originalPrice ?? product?.price ?? 0);
  const discounted = Number(pricing?.discountedPrice ?? original);
  const hasDiscount = Boolean(pricing?.discount) || discounted < original;
  if (!hasDiscount) return { final: product?.price ?? original, hasDiscount };

  const percent =
    pricing?.discount?.type?.toUpperCase() === "PERCENTAGE"
      ? pricing?.discount?.value
      : null;
  const amount = pricing?.discountAmount || pricing?.discount?.value;
  return {
    final: discounted,
    original,
    hasDiscount,
    label: percent ? `${percent}% off` : amount ? `$${amount} off` : "Sale",
  };
};

const fulfilmentOf = ({ fulfillmentMethod: method } = {}) => {
  if (method?.selfPickup && method?.delivery) return "Pickup or delivery";
  return method?.selfPickup ? "Pickup" : "Delivery";
};

/**
 * Product card: photo with the price notched into its corner. `action` is the
 * top-right control (save or manage); it sits outside the open-product button.
 */
const ListingTile = ({ product, onOpen, action, priority }) => {
  const { final, original, hasDiscount, label } = priceOf(product);
  const { count, average } = ratingOf(product?.avgRating);
  const quantity = Number(product?.quantity ?? 0);
  const sold = Number(product?.quantitySold ?? 0);
  const seller = product?.sellerDetails;
  // Some listings saved the dropdown placeholder instead of a place.
  const place = [product?.city, product?.state]
    .filter((part) => part && !/^select /i.test(part))
    .join(", ");

  return (
    <article className="group relative flex h-full w-full flex-col rounded-2xl bg-white p-1.5 ring-1 ring-line sm:p-2">
      <div className="relative aspect-square w-full">
        <button
          type="button"
          onClick={onOpen}
          aria-label={`View ${product?.name}`}
          className="relative block h-full w-full overflow-hidden rounded-xl bg-canvas"
        >
          <HoverImages images={product?.images} priority={priority} />
        </button>

        <span className="notch pointer-events-none">
          <span
            className={`text-base font-black leading-none tracking-tight sm:text-[21px] ${
              hasDiscount ? "text-sale" : "text-brand-deep"
            }`}
          >
            ${money(final)}
          </span>
          {hasDiscount && (
            <span className="text-xs font-medium text-muted line-through">
              ${money(original)}
            </span>
          )}
        </span>

        {hasDiscount && (
          <span className="absolute left-2 top-2 rounded-full bg-sale px-2 py-0.5 text-[10px] sm:left-3 sm:top-3 sm:px-3 sm:py-1 sm:text-xs font-black text-white shadow-md">
            {label}
          </span>
        )}
        {action}
      </div>

      <div
        className="flex flex-1 cursor-pointer flex-col px-1.5 pb-1 pt-2 sm:px-2.5 sm:pb-2 sm:pt-3"
        onClick={onOpen}
      >
        <h3
          className="line-clamp-2 min-h-[2.6em] text-[13px] font-bold leading-snug text-ink [overflow-wrap:anywhere] sm:text-[15px]"
          title={product?.name}
        >
          {product?.name}
        </h3>
        <div
          data-rating
          className="mt-1 flex items-center gap-1.5 text-[11px] leading-none sm:text-xs"
          title={count > 0 ? `${average.toFixed(1)} out of 5 from ${count} ${count === 1 ? "review" : "reviews"}` : "No reviews yet"}
        >
          <Stars average={average} className="text-[11px] sm:text-xs" />
          {count > 0 ? (
            <span className="font-bold tabular-nums text-ink">
              {average.toFixed(1)}
              <span className="ml-0.5 font-medium text-muted">({count})</span>
            </span>
          ) : (
            <span className="font-medium text-muted">No reviews yet</span>
          )}
        </div>
        <p className="mt-1.5 truncate text-xs text-muted">
          {[fulfilmentOf(product), place].filter(Boolean).join(" in ")}
        </p>

        <div className="mt-auto flex items-center justify-between gap-2 pt-2 text-xs sm:pt-3">
          {seller?.name ? (
            <span className="flex min-w-0 items-center gap-1.5 font-medium text-ink max-sm:hidden">
              <span className="relative h-6 w-6 shrink-0 overflow-hidden rounded-full bg-gradient-to-br from-brand to-brand-deep text-white">
                <span className="grid h-full w-full place-items-center text-[11px] font-bold uppercase">
                  {seller.name[0]}
                </span>
                {seller.profileImage && (
                  <img
                    src={seller.profileImage}
                    alt=""
                    loading="lazy"
                    onError={(e) => e.currentTarget.remove()}
                    className="absolute inset-0 h-full w-full object-cover"
                  />
                )}
              </span>
              <span className="truncate">{seller.name}</span>
              {seller.identityVerified && (
                <MdVerified className="shrink-0 text-sm text-brand" title="Verified seller" />
              )}
            </span>
          ) : (
            <span className="text-muted">{sold > 0 ? `${sold} sold` : ""}</span>
          )}

          {quantity <= 0 ? (
            <span className="shrink-0 font-bold text-sale">Sold out</span>
          ) : quantity <= 5 ? (
            <span className="shrink-0 font-bold text-amber-700">Only {quantity} left</span>
          ) : (
            <span className="shrink-0 font-medium text-emerald-700">In stock</span>
          )}
        </div>
      </div>
    </article>
  );
};

export default ListingTile;
