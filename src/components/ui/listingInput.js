/** Digits and one decimal point, two places. */
export const cleanPrice = (input) => {
  const [whole, ...rest] = input.replace(/[^0-9.]/g, "").split(".");
  return rest.length ? `${whole}.${rest[0].slice(0, 2)}` : whole;
};

export const formatPhone = (input) => {
  const d = input.replace(/\D/g, "").slice(0, 10);
  if (d.length > 6) return `(${d.slice(0, 3)}) ${d.slice(3, 6)} ${d.slice(6)}`;
  if (d.length > 3) return `(${d.slice(0, 3)}) ${d.slice(3)}`;
  return d ? `(${d}` : "";
};
