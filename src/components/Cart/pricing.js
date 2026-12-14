/** Price facts for one cart line. */
export const linePrice = (item) => {
  const pricing = item?.pricing || item?.product?.pricing;
  const hasDiscount =
    Boolean(pricing?.discount) ||
    (pricing?.discountedPrice !== undefined &&
      pricing?.originalPrice !== undefined &&
      Number(pricing?.discountedPrice) < Number(pricing?.originalPrice));
  const price = Number(item?.product?.price || 0);
  const original = pricing?.originalPrice !== undefined ? Number(pricing.originalPrice) : price;
  const final = hasDiscount ? Number(pricing?.discountedPrice) : price;

  const type = pricing?.discount?.type?.toUpperCase() || (pricing?.discountAmount ? "FIXED_AMOUNT" : "");
  const amount = pricing?.discountAmount || pricing?.discount?.value;
  let badge = "";
  if (hasDiscount && type === "PERCENTAGE")
    badge = `${pricing?.discount?.value || Math.round(((original - final) / original) * 100)}% off`;
  else if (hasDiscount && amount) badge = `$${amount} off`;

  return { hasDiscount, original, final, badge };
};

export const lineImage = (item) =>
  item?.product?.images?.[0]?.url ||
  item?.product?.images?.[0] ||
  item?.product?.productImages?.[0] ||
  "/placeholder-product.png";
