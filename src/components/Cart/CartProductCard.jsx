import { useContext, useState } from "react";
import { Link } from "react-router-dom";
import { FiMinus, FiPlus, FiTrash2, FiTruck, FiMapPin } from "react-icons/fi";
import { confirmAction } from "../ui/confirm";
import { money } from "../ui/listing";
import { linePrice, lineImage } from "./pricing";
import { BASE_URL } from "../../api/api";
import { AuthContext } from "../../context/authContext";
import axios from "axios";
import { toast } from "react-toastify";

const CartProductCard = ({ products, fetchCartProducts }) => {
  const [quantity, setQuantity] = useState(products?.quantity);
  const { user } = useContext(AuthContext);
  const [busy, setBusy] = useState(false);

  const handleIncrementQuantity = async (type) => {
    if (type === "increment" && products?.product?.quantity === quantity) {
      toast.error("No more quantity available.");
      return;
    }
    const endpoint =
      type === "increment"
        ? `${BASE_URL}/users/cart-product-increment-by-one/${products?.product?._id}`
        : `${BASE_URL}/users/cart-product-decrement-by-one/${products?.product?._id}`;
    setBusy(true);
    try {
      const res = await axios.put(
        endpoint,
        {},
        {
          headers: {
            Authorization: `Bearer ${user?.token}`,
          },
        }
      );
      // console.log("increment by one res >>>>>>", res);
      if (res.status == 200) {
        setQuantity(res?.data?.data?.quantity);
        fetchCartProducts();
      }
    } catch (error) {
      // console.log("decrement by one err >>>>>>", error);
      toast.error(error?.response?.data?.message);
    } finally {
      setBusy(false);
    }
  };

  const handleRemoveCartItems = async () => {
    const sure = await confirmAction({
      title: "Remove from cart?",
      message: `${products?.product?.name || "This item"} will be taken out of your cart.`,
      confirmLabel: "Remove",
    });
    if (!sure) return;
    try {
      const res = await axios.delete(
        `${BASE_URL}/users/cart-product/${products?.product?._id}`,
        {
          headers: {
            Authorization: `Bearer ${user?.token}`,
          },
        }
      );
      console.log("removed cart items >>>", res?.data);
      if (res?.data?.success) {
        toast.success(res?.data?.message);
        fetchCartProducts();
      }
    } catch (error) {
      console.log(
        "error while deleting cart items >>>>",
        error?.response?.data
      );
      toast.error(error?.response?.data?.message);
    }
  };

  const { hasDiscount, original, final, badge } = linePrice(products);
  const delivery = products?.fulfillmentMethod?.delivery;
  const productPath = `/products/${products?.product?._id}`;
  const step =
    "grid h-9 w-9 place-items-center rounded-full bg-white text-ink shadow-sm transition hover:bg-brand hover:text-white disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-white disabled:hover:text-ink";

  return (
    <article className="surface flex gap-4 p-3 sm:gap-5 sm:p-4">
      <Link to={productPath} className="relative h-24 w-24 shrink-0 overflow-hidden rounded-2xl bg-canvas sm:h-32 sm:w-32">
        <img src={lineImage(products)} alt="" className="h-full w-full object-cover" />
        {badge && (
          <span className="absolute left-2 top-2 rounded-full bg-sale px-2 py-0.5 text-[11px] font-bold text-white">
            {badge}
          </span>
        )}
      </Link>

      <div className="flex min-w-0 flex-1 flex-col justify-between gap-3 py-1">
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <Link to={productPath} className="line-clamp-2 text-base font-bold hover:text-brand-deep">
              {products?.product?.name}
            </Link>
            <p className="mt-1 flex items-center gap-1.5 text-sm text-muted">
              {delivery ? <FiTruck /> : <FiMapPin />}
              {delivery ? "Delivery" : "Self pickup"}
            </p>
          </div>
          <div className="shrink-0 text-right">
            <p className={`text-xl font-black ${hasDiscount ? "text-sale" : "text-ink"}`}>
              ${money(final * (Number(quantity) || 1))}
            </p>
            <p className="text-xs text-muted">
              {hasDiscount && <span className="mr-1.5 line-through">${money(original)}</span>}
              ${money(final)} each
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-1 rounded-full bg-canvas p-1">
            <button
              type="button"
              aria-label="One less"
              disabled={busy || quantity <= 1}
              onClick={() => handleIncrementQuantity("decrement")}
              className={step}
            >
              <FiMinus />
            </button>
            <span className="w-9 text-center text-sm font-bold" aria-live="polite">
              {quantity}
            </span>
            <button
              type="button"
              aria-label="One more"
              disabled={busy}
              onClick={() => handleIncrementQuantity("increment")}
              className={step}
            >
              <FiPlus />
            </button>
          </div>
          <button
            type="button"
            onClick={handleRemoveCartItems}
            className="flex items-center gap-2 rounded-full border border-line px-4 py-2 text-sm font-bold text-muted transition hover:border-sale hover:bg-red-50 hover:text-sale"
          >
            <FiTrash2 /> Remove
          </button>
        </div>
      </div>
    </article>
  );
};

export default CartProductCard;
