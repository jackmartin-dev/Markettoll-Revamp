import React, { useContext, useState } from "react";
import { IoClose } from "react-icons/io5";
import { FaCheck } from "react-icons/fa6";
import axios from "axios";
import { BASE_URL, STRIPE_PUBLISHABLE_KEY } from "../../api/api";
import { CartProductContext } from "../../context/cartProductContext";
import { AuthContext } from "../../context/authContext";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";
import ButtonLoader from "../Global/ButtonLoader";
import { FiLock } from "react-icons/fi";
import { money } from "../ui/listing";
import { loadStripe } from "@stripe/stripe-js";
import Overlay from "../ui/Overlay";

const CartSummary = ({
  onclick,
  count,
  isOrderPlaced,
  setIsOrderPlaced,
  cartProducts,
  totalAmount,
  fetchCartProducts,
  setCount,
}) => {
  const { data, cartCount, setCartCount } = useContext(CartProductContext);
  const { user } = useContext(AuthContext);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const [orderId, setOrderId] = useState(null);
  const [orderData, setOrderData] = useState(null);

const handlePlaceOrder = async () => {
  setLoading(true);

  try {
    // 1️⃣ First API — transient
    const transientRes = await axios.post(
      `${BASE_URL}/users/order-product-transient`,
      {
        deliveryAddress: data?.deliveryAddress,
        paymentMethod: data?.paymentMethod,
      },
      {
        headers: {
          Authorization: `Bearer ${user?.token}`,
        },
      }
    );

    if (transientRes?.status !== 201) {
      toast.error("Failed to initialize payment");
      return;
    }

    // 2️⃣ Second API — purchased
    const purchasedRes = await axios.post(
      `${BASE_URL}/users/order-product-purchased`,
      {},
      {
        headers: {
          Authorization: `Bearer ${user?.token}`,
        },

      }
    );
   
    const { paymentIntent } = purchasedRes.data.data;

    // 3️⃣ Handle 3D Secure AFTER purchased API
    if (paymentIntent?.status === "requires_action") {
      const stripe = await loadStripe(STRIPE_PUBLISHABLE_KEY);

      const result = await stripe.confirmCardPayment(
        paymentIntent.clientSecret
      );

      if (result.error) {
        toast.error(result.error.message);
        return;
      }

      if (result.paymentIntent.status !== "succeeded") {
        toast.error("Payment authentication failed");
        return;
      }
    }

    // 4️⃣ Success
    setOrderId(purchasedRes.data.data._id);
    setOrderData(purchasedRes.data.data);
    setIsOrderPlaced(true);
    setCartCount(0);

  } catch (error) {
    console.log(error)
    toast.error(
      error?.response?.data?.message || "Something went wrong"
    );
  } finally {
    setLoading(false);
  }
};

  const handleCloseModal = () => {
    setIsOrderPlaced(!isOrderPlaced);
    // navigate(`/`);
    navigate(`/order-details/${orderId}`, { state: { orderData } });
  };
  return (
    <aside className="surface p-6 lg:sticky lg:top-28">
      <h3 className="text-xl font-bold tracking-tight">Order summary</h3>
      <dl className="mt-4 space-y-3 text-sm">
        <div className="flex justify-between text-muted">
          <dt>
            Subtotal ({cartCount} {cartCount === 1 ? "item" : "items"})
          </dt>
          <dd>${money(totalAmount)}</dd>
        </div>
        <div className="flex items-baseline justify-between border-t border-line pt-3">
          <dt className="text-base font-bold">Total</dt>
          <dd className="text-2xl font-black text-brand-deep">${money(totalAmount)}</dd>
        </div>
      </dl>

      <div className="action-bar">
        <p className="shrink-0 lg:hidden">
          <span className="block text-xs text-muted">Total</span>
          <span className="text-xl font-black text-brand-deep">${money(totalAmount)}</span>
        </p>
      <button
        type="button"
        disabled={!cartProducts?.length || loading}
        onClick={count === 3 ? handlePlaceOrder : onclick}
        className="btn-primary flex-1 !py-3.5 lg:mt-5 lg:w-full"
      >
        {count === 0 ? (
          "Proceed to checkout"
        ) : count === 3 ? (
          loading ? (
            <ButtonLoader />
          ) : (
            "Place order"
          )
        ) : (
          "Continue"
        )}
      </button>
      </div>
      <p className="mt-3 flex items-center justify-center gap-1.5 text-xs text-muted">
        <FiLock /> Payments are processed by Stripe
      </p>
      <OrderModal isOrderPlaced={isOrderPlaced} onclick={handleCloseModal} />
    </aside>
  );
};

export default CartSummary;

const OrderModal = ({ isOrderPlaced, onclick }) => {
  return (
    isOrderPlaced && (
      <Overlay className="w-full h-screen bg-[rgba(0,0,0,0.5)] fixed inset-0 z-50 flex items-center justify-center px-4">
        <div className="bg-white border border-line rounded-3xl p-8 relative w-[440px] h-[228px] flex flex-col items-center justify-center gap-1">
          <button
            type="button"
            onClick={onclick}
            className="w-6 h-6 bg-canvas rounded-full p-1 absolute top-4 right-4"
          >
            <IoClose className="w-full h-full" />
          </button>

          <div className="w-[69.67px] h-[69.67px] blue-bg rounded-full p-2.5 mb-2">
            <FaCheck className="w-full h-full text-white" />
          </div>
          <span className="text-[18px] blue-text font-bold">Order Placed</span>
          <span className="text-base text-muted">
            Your order has been placed successfully!
          </span>
        </div>
      </Overlay>
    )
  );
};
