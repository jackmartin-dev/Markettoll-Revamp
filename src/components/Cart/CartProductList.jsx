import { FiTrash2 } from "react-icons/fi";
import CartProductCard from "./CartProductCard";

const CartProductList = ({ cartProducts, fetchCartProducts, removeCartProducts, loading }) => (
  <div>
    <div className="mb-4 flex items-center justify-between gap-4">
      <h2 className="section-title">
        {cartProducts?.length} {cartProducts?.length === 1 ? "item" : "items"}
      </h2>
      <button
        type="button"
        disabled={!cartProducts?.length || loading}
        onClick={removeCartProducts}
        className="flex items-center gap-2 rounded-full px-4 py-2 text-sm font-bold text-sale transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
      >
        <FiTrash2 /> Remove all
      </button>
    </div>
    <div className="space-y-3">
      {cartProducts?.map((item) => (
        <CartProductCard
          key={item?.product?._id}
          products={item}
          fetchCartProducts={fetchCartProducts}
        />
      ))}
    </div>
  </div>
);

export default CartProductList;
