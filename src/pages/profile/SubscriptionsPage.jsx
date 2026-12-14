import React, { useContext, useEffect, useState } from "react";
import { FaCheck } from "react-icons/fa6";
import { useNavigate } from "react-router-dom";
import { SUBSCRIPTION_PLANS } from "../../constants/subscriptions";
import { AuthContext } from "../../context/authContext";
import axios from "axios";
import { BASE_URL, STRIPE_PUBLISHABLE_KEY } from "../../api/api";
import { loadStripe } from "@stripe/stripe-js";
import { useStripe, Elements } from "@stripe/react-stripe-js";
import { toast } from "react-toastify";
import { IoClose } from "react-icons/io5";
import ButtonLoader from "../../components/Global/ButtonLoader";
import Overlay from "../../components/ui/Overlay";

const stripePromise = loadStripe(STRIPE_PUBLISHABLE_KEY);

const SubscriptionsPage = () => {
  return (
    // <Elements stripe={stripePromise}>
    <div className="shell py-6">
      <div className="rounded-2xl p-5 bg-canvas">
        <div className="w-full p-6 bg-white rounded-2xl">
          
          

          <div className="w-full mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            {SUBSCRIPTION_PLANS.map((p, index) => {
              return (
                <PackageCard
                  key={index}
                  index={index}
                  title={p.title}
                  features={p.features}
                  duration={p.duration}
                  endpoint={p.endpoint}
                  planType={p.planType}
                />
              );
            })}
          </div>
        </div>
      </div>
    </div>
    // </Elements>
  );
};

export default SubscriptionsPage;

const PackageCard = ({
  index,
  title,
  features,
  duration,
  endpoint,
  planType,
}) => {
  const { user, userProfile, fetchUserProfile } = useContext(AuthContext);
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);

  const handleCloseModal = () => {
    setShowModal(!showModal);
  };

  const SubscribeFreePlan = async () => {
    try {
      const response = await axios.post(
        `${BASE_URL}${endpoint}`,
        {},
        {
          headers: {
            Authorization: `Bearer ${user?.token}`,
          },
        }
      );
      console.log(`FreePlan Subscription Success:`, response.data);
      if (response.data.success) {
        navigate("/profile-setup");
      }
    } catch (error) {
      console.error(
        `FreePlan Subscription Failed:`,
        error.response ? error.response.data : error.message
      );
      toast.error(error.response.data?.message);
    }
  };


  const handleSubscription = async () => {
    setLoading(true);

    try {
      // ✅ FREE PLAN
      if (planType === "Free Plan") {
        const res = await axios.post(
          `${BASE_URL}/users/subscribe-free-plan`,
          {},
          {
            headers: {
              Authorization: `Bearer ${user?.token}`,
            },
          }
        );

        if (res?.status === 201) {
          fetchUserProfile();
          handleCloseModal();
          toast.success(res?.data?.message);
          navigate("/account/subscriptions");
        } else {
          toast.error("Something went wrong while subscribing.");
        }

        return;
      }

      // ✅ PAID PLAN
      if (
        userProfile?.subscriptionPlan?.name === "Free Plan" ||
        userProfile?.subscriptionPlan?.name === "No Plan"
      ) {
        // Direct subscribe
        const res = await axios.post(
          `${BASE_URL}/stripe/subscribe-paid-plan-stripe`,
          {
            subscriptionName: planType,
            paymentMethodId: userProfile?.stripeCustomer?.paymentMethod?.id,
          },
          {
            headers: {
              Authorization: `Bearer ${user?.token}`,
            },
          }
        );

        const clientSecret = res?.data?.data?.clientSecret;
        const paymentMethodId = res?.data?.data?.paymentMethod;
        const status = res?.data?.data?.status;
        
        if (status === "requires_action") {
          const stripe = await loadStripe(STRIPE_PUBLISHABLE_KEY);

          const result = await stripe.confirmCardPayment(clientSecret, {
            payment_method: paymentMethodId,
          });

          if (result.error) {
            toast.error(result.error.message);
            return;
          }

          return;
        }


        if (res?.status === 201) {
          fetchUserProfile();
          handleCloseModal();
          toast.success(res?.data?.message);
          navigate("/account/subscriptions");
        } else {
          toast.error("Something went wrong while subscribing.");
        }
      } else {
        // Upgrade / Downgrade flow

        const unsubscribeResponse = await axios.post(
          `${BASE_URL}/stripe/unsubscribe-paid-plan-stripe`,
          {
            subscriptionName: userProfile?.subscriptionPlan?.name,
          },
          {
            headers: {
              Authorization: `Bearer ${user?.token}`,
            },
          }
        );

        if (unsubscribeResponse?.status === 200) {
          const res = await axios.post(
            `${BASE_URL}/stripe/subscribe-paid-plan-stripe`,
            {
              subscriptionName: planType, // ✅ selected plan
              paymentMethodId: userProfile?.stripeCustomer?.paymentMethod?.id,
            },
            {
              headers: {
                Authorization: `Bearer ${user?.token}`,
              },
            }
          );

          const clientSecret = res?.data?.data?.clientSecret;
          const paymentMethodId = res?.data?.data?.paymentIntent;
          const status = res?.data?.data?.status;
          
          if (status === "requires_action") {
            const stripe = await loadStripe(STRIPE_PUBLISHABLE_KEY);

            const result = await stripe.confirmCardPayment(clientSecret, {
              payment_method: paymentMethodId,
            });

            if (result.error) {
              toast.error(result.error.message);
              return;
            }

            return;
          }


          if (res?.status === 201) {
            fetchUserProfile();
            handleCloseModal();
            toast.success(res?.data?.message);
            navigate("/account/subscriptions");
          }
        } else {
          toast.error("Something went wrong during unsubscribe.");
        }
      }
    } catch (error) {
      console.error("handleSubscription error >>>", error);
      toast.error(error?.response?.data?.message || "An error occurred.");
      navigate("/settings/payment");
    } finally {
      setLoading(false);
    }
  };
  console.log(userProfile, "userProfile====>")
  return (
    <div className="border rounded-3xl px-3 p-6 flex flex-col justify-between gap-1">
      <div className="w-full flex items-center justify-between">
        <span className="blue-bg px-4 md:px-6 py-2.5 rounded-full text-center text-white font-medium text-sm float-end">
          {planType}
        </span>
        {userProfile?.subscriptionPlan?.name == planType ? (
          <span className="bg-red-500 px-3 py-1.5 rounded-full text-center text-white font-medium text-sm float-end">
            Subscribed
          </span>
        ) : null}
      </div>
      <h3 className="text-ink tracking-tight font-bold text-[52px]">
        {index == 0 ? (
          "Free Plan"
        ) : (
          <>
            <span className="text-[22px] relative -top-5">$</span>
            <span className="mx-1">{title}</span>
            <span className="text-[22px]">/ {duration}</span>
          </>
        )}
      </h3>
      <ul>
        {features?.map((p, index) => {
          return (
            <li key={index} className="flex items-center w-full gap-2 mt-3.5">
              <div className="w-[17px] h-[17px] blue-bg p-0.5 rounded-full block">
                <FaCheck className="text-white w-full h-full" />
              </div>

              <span>{p}</span>
            </li>
          );
        })}
      </ul>

      <button
        type="button"
        onClick={() => handleSubscription()}
        disabled={userProfile?.subscriptionPlan?.name == planType}
        className="blue-bg text-white font-bold text-center py-3 mt-5 rounded-full disabled:cursor-not-allowed h-[50px]"
      >
        {loading ? <ButtonLoader /> : "Upgrade"}
      </button>
      <PlanPurchaseSuccessModal
        showModal={showModal}
        onclick={handleCloseModal}
      />
    </div>
  );
};

const PlanPurchaseSuccessModal = ({ onclick, showModal }) => {
  return (
    showModal && (
      <Overlay
        className={`w-full h-screen bg-[rgba(0,0,0,0.3)] fixed inset-0 z-40 flex items-center justify-center padding-x`}
      >
        <div className="w-full bg-white border border-line lg:w-[440px] h-[244px] rounded-3xl flex flex-col items-center justify-center relative gap-2">
          <button
            type="button"
            onClick={onclick}
            className="w-[30px] h-[30px] bg-gray-200 absolute top-4 right-4 rounded-full p-1"
          >
            <IoClose className="w-full h-full" />
          </button>
          <div className="w-[69.67px] h-[69.67px] rounded-full blue-bg flex items-center justify-center p-2.5">
            <FaCheck className="w-full h-full text-white" />
          </div>
          <span className="text-[20px] font-bold blue-text">
            Congratulations!
          </span>
          <span className="text-base font-normal text-muted">
            You have successfully Purchase plan.
          </span>
        </div>
      </Overlay>
    )
  );
};
