/** Formatting shared by product cards and the product page. */
export const money = (value) =>
  Number.isFinite(Number(value))
    ? Number(value).toLocaleString("en-US", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      })
    : value;

export const ratingOf = (rating) => {
  const counts = ["oneStar", "twoStar", "threeStar", "fourStar", "fiveStar"].map(
    (key) => Number(rating?.[key]) || 0
  );
  const count = counts.reduce((sum, n) => sum + n, 0);
  const total = counts.reduce((sum, n, i) => sum + n * (i + 1), 0);
  return { counts, count, average: count ? total / count : 0 };
};
