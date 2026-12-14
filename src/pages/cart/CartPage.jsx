import React, { useContext, useEffect, useState } from "react";
import CartProductList from "../../components/Cart/CartProductList";
import CartSummary from "../../components/Cart/CartSummary";
import DeliveryAddress from "../../components/Cart/DeliveryAddress";
import SelectPaymentMethod from "../../components/Cart/SelectPaymentMethod";
import OrderReview from "../../components/Cart/OrderReview";
import { AuthContext } from "../../context/authContext";
import axios from "axios";
import { BASE_URL, STRIPE_PUBLISHABLE_KEY } from "../../api/api";
import { RowSkeletons } from "../../components/ui/Skeletons";
import EmptyState from "../../components/ui/EmptyState";
import { FiShoppingCart } from "react-icons/fi";
import { Elements } from "@stripe/react-stripe-js";
import { loadStripe } from "@stripe/stripe-js";
import { CartProductContext } from "../../context/cartProductContext";
import { Link, useNavigate } from "react-router-dom";
import { confirmAction } from "../../components/ui/confirm";

const stripePromise = loadStripe(
  STRIPE_PUBLISHABLE_KEY
);

const CartPage = () => {
  const [count, setCount] = useState(0);
  const [isOrderPlaced, setIsOrderPlaced] = useState(false);
  const [cartProducts, setCartProducts] = useState([]);
  const { data, setCartCount } = useContext(CartProductContext);
  const { user } = useContext(AuthContext);
  const [loading, setLoading] = useState(true);
  const [isAnyProductToDeliver, setIsAnyProductToDeliver] = useState(null);
  const [removingProducts, setRemovingProducts] = useState(false);
  const navigate = useNavigate();

  const fetchCartProducts = async () => {
    try {
      const res = await axios.get(`${BASE_URL}/users/cart-products`, {
        headers: {
          Authorization: `Bearer ${user?.token}`,
        },
      });
      console.log("cartProducts >>>", res?.data?.data);
      setCartProducts(res?.data?.data);
      setCartCount(res?.data?.data?.length);
    } catch (error) {
      console.log("cartProducts err >>>", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCartProducts();
  }, []);

  useEffect(() => {
    const checkFulfillmentMethod = cartProducts?.find((p) => {
      return p?.fulfillmentMethod?.delivery === true;
    });

    setIsAnyProductToDeliver(checkFulfillmentMethod !== undefined);
  }, [cartProducts]);

  const handleIncrementCount = () => {
    if (count == 1) {
      if (data?.deliveryAddress) {
        console.log(data?.deliveryAddress, "data?.deliveryAddress")
        setCount(count + 1);
      }
    } else if (count === 2 && !data?.paymentMethod) {
      console.log('elseeeeeeee if')
      setCount(count);
    } else {
      console.log("elseeeeeeee")
      setCount(count + 1);
    }
  };

  const handleDecrementCount = () => {
    setCount(count - 1);
  };

  const [totalPrice, setTotalPrice] = useState(0);
  useEffect(() => {
    if (!Array.isArray(cartProducts)) {
      setTotalPrice(0);
      return;
    }
    const total = cartProducts.reduce((acc, cartItem) => {
      const pricing = cartItem?.pricing || cartItem?.product?.pricing;
      const hasDiscount =
        Boolean(pricing?.discount) ||
        (pricing?.discountedPrice !== undefined &&
          pricing?.originalPrice !== undefined &&
          Number(pricing?.discountedPrice) < Number(pricing?.originalPrice));

      const price = hasDiscount
        ? Number(pricing?.discountedPrice)
        : Number(cartItem?.product?.price || 0);

      const quantity = Number(cartItem?.quantity || 1);
      return acc + price * quantity;
    }, 0);
    setTotalPrice(total);
  }, [cartProducts]);

  const removeCartProducts = async () => {
    if (!(await confirmAction({ title: "Clear your cart?", message: "Every item in it will be removed.", confirmLabel: "Remove all" }))) return;
    setRemovingProducts(true);
    try {
      const res = await axios.delete(`${BASE_URL}/users/cart-clear`, {
        headers: {
          Authorization: `Bearer ${user?.token}`,
        },
      });
      console.log("remove cart prods res >>>", res);
      if (res?.status === 200) {
        // toast.success(res?.data?.message);
        // navigate("/");
        fetchCartProducts()
      }
    } catch (error) {
      console.log("err while removing cart products >>>", error);
    } finally {
      setRemovingProducts(false);
    }
  };


  if (loading) {
    return <div className="shell py-8"><RowSkeletons /></div>;
  }

  if (!cartProducts?.length) {
    return (
      <div className="shell py-10">
        <EmptyState icon={FiShoppingCart} title="Your cart is empty" text="Things you add will wait for you here.">
          <Link to="/" className="btn-primary">
            Continue shopping
          </Link>
        </EmptyState>
      </div>
    );
  }
  return (
    <div className="shell py-4 lg:py-6">
      <ol className="mb-4 flex gap-2 lg:mb-6" aria-label="Checkout steps">
        {["Cart", "Delivery", "Payment", "Review"].map((label, i) => (
          <li key={label} aria-current={i === count ? "step" : undefined} className="flex-1">
            <span
              className={`block h-1.5 rounded-full transition-colors duration-500 ${i <= count ? "bg-brand" : "bg-line"}`}
            />
            <span className={`mt-2 block text-xs font-bold lg:text-sm ${i <= count ? "text-ink" : "text-muted"}`}>{label}</span>
          </li>
        ))}
      </ol>
      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_380px]">
        <div key={count} className="enter">
          {count === 0 ? (
            <CartProductList
              cartProducts={cartProducts}
              fetchCartProducts={fetchCartProducts}
              loading={removingProducts}
              removeCartProducts={removeCartProducts}
            />
          ) : count === 1 ? (
            isAnyProductToDeliver ? (
              <DeliveryAddress onclick={handleDecrementCount} />
            ) : null
          ) : count === 2 ? (
            <Elements stripe={stripePromise}>
              <SelectPaymentMethod onclick={handleDecrementCount} />
            </Elements>
          ) : count === 3 ? (
            <OrderReview
              onclick={handleDecrementCount}
              isAnyProductToDeliver={isAnyProductToDeliver}
              cartProducts={cartProducts}
            />
          ) : null}
        </div>
        <CartSummary
          onclick={handleIncrementCount}
          count={count}
          setCount={setCount}
          isOrderPlaced={isOrderPlaced}
          setIsOrderPlaced={setIsOrderPlaced}
          cartProducts={cartProducts}
          totalAmount={totalPrice}
          fetchCartProducts={fetchCartProducts}
        />
      </div>
    </div>
  );
};

export default CartPage;
