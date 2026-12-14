import { useContext } from "react";
import { useNavigate } from "react-router-dom";
import CartIcon from "./CartIcon";
import { AuthContext } from "../../context/authContext";
import { CartProductContext } from "../../context/cartProductContext";
import BackButton from "./BackButton";
import { askLogin } from "./loginPrompt";

const glass = "!border-white/70 !bg-white/80 !text-ink backdrop-blur-md";

/** Back and cart for phone pages that open on an edge-to-edge photo; they stay as you scroll. */
const CoverBar = () => {
  const { user } = useContext(AuthContext);
  const { cartCount } = useContext(CartProductContext);
  const count = user ? cartCount : 0;
  const navigate = useNavigate();

  return (
    <div className="pointer-events-none fixed inset-x-3 top-[calc(12px+env(safe-area-inset-top))] z-30 flex justify-between lg:hidden">
      <BackButton className={`pointer-events-auto ${glass}`} />
      <button
        type="button"
        aria-label="Cart"
        data-cart-target
        onClick={() => (user ? navigate("/cart") : askLogin("view your cart"))}
        className={`pointer-events-auto relative grid h-11 w-11 place-items-center rounded-full border text-xl shadow-card ${glass}`}
      >
        <CartIcon count={count} />
      </button>
    </div>
  );
};

export default CoverBar;
