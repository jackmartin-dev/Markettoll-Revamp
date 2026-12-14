import { FiShoppingCart } from "react-icons/fi";

/** The cart with its count pinned to the icon, so it sits the same on any button. */
const CartIcon = ({ count, ring = "ring-white" }) => (
  <span className="relative grid place-items-center">
    <FiShoppingCart />
    {count > 0 && (
      <span
        className={`absolute -right-2.5 -top-2 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-sale px-1 text-[10px] font-bold tabular-nums leading-none text-white ring-2 ${ring}`}
      >
        {count > 99 ? "99+" : count}
      </span>
    )}
  </span>
);

export default CartIcon;
