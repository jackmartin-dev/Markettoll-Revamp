import React, { useContext, useState } from "react";
import { FaCheck } from "react-icons/fa";
import { useLocation, useNavigate } from "react-router-dom";
import { MdOutlineKeyboardArrowRight } from "react-icons/md";
import { IoClose } from "react-icons/io5";
import { AuthContext } from "../../context/authContext";
import { BASE_URL } from "../../api/api";
import { useStripe, useElements, CardElement } from "@stripe/react-stripe-js";
import axios from "axios";
import { toast } from "react-toastify";
import ButtonLoader from "../../components/Global/ButtonLoader";
import { PageBack } from "../../components/ui/PageHeader";
import Overlay from "../../components/ui/Overlay";

const AddPaymentPage = () => {
  const [addCard, setAddCard] = useState(false);
  const [showCard, setShowCard] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [showInfoModal, setShowInfoModal] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [paymentMethodId, setPaymentMethodId] = useState(null);

  const location = useLocation();
  const navigate = useNavigate();
  const { user, fetchUserProfile, userProfile } = useContext(AuthContext);
  const { plan } = location.state;
  const [loading, setLoading] = useState(false);

  const stripe = useStripe();
  const elements = useElements();

  const handleCloseInfoModal = () => {
    setShowInfoModal(false);
    navigate("/profile-setup");
  };

  const handleAddCardTrue = () => {
    setAddCard(!addCard);
  };

  const handleAddCardFalse = async () => {
    setLoading(true);
    try {
      if (!stripe || !elements) {
        // console.log("Stripe.js has not loaded yet.");
        toast.error("Stripe has not loaded yet.");
        return;
      }

      const cardElement = elements.getElement(CardElement);

      if (!cardElement) {
        // console.error("CardElement is not rendered.");
        toast.error("Something went wrong.");
        return;
      }

      const { error, paymentMethod } = await stripe.createPaymentMethod({
        type: "card",
        card: cardElement,
      });

      if (error) {
        console.error(error);
        setIsProcessing(false);
        toast.error("Error processing payment method: " + error.message);
        return;
      }

      setPaymentMethodId(paymentMethod?.id);
      fetchUserProfile();
      if (paymentMethod?.id) {
        // setAddCard(!addCard);
        try {
          const response = await axios.post(
            `${BASE_URL}/stripe/customer-card`,
            {
              paymentMethodId: paymentMethod?.id,
            },
            {
              headers: {
                Authorization: `Bearer ${user?.token}`,
              },
            }
          );

          // console.log("subscription purchased >>>", response);
          if (response?.data?.success) {
            // setShowSuccessModal(true);
            setAddCard(!addCard);
            fetchUserProfile();
          }
          // setShowCard(!showCard);
        } catch (error) {
          console.log("error while purchasing plan >>", error?.response?.data);
          toast.error(
            error?.response?.data?.message || "Something went wrong."
          );
        }
      }
    } catch (error) {
      console.log("err while adding card >>>", error?.response?.data);
      toast.error(error?.response?.data?.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  const handleSubscribePlan = async () => {
    try {
      const res = await axios.post(
        `${BASE_URL}/stripe/subscribe-paid-plan-stripe`,
        {
          subscriptionName: plan?.planType || "",
        },
        {
          headers: {
            Authorization: `Bearer ${user?.token}`,
          },
        }
      );
      // console.log("subscription successfull >>", res?.data);
      if (res?.data?.success) {
        setShowSuccessModal(true);
      }
    } catch (error) {
      // console.log("error while subscribing >>>", error);
      toast.error(error?.response?.data?.message);
    }
  };

  return (
    <div className="shell py-6">
      <div className="w-full py-12 lg:py-16 rounded-3xl bg-white border border-line shadow-card relative px-4">
        {addCard && (
          <PageBack onClick={handleAddCardTrue} />
        )}
        <h2 className="text-2xl lg:text-[36px] text-ink tracking-tight font-bold text-center">
          {addCard ? "Add Your Card Details" : "Add Your Payment Details"}
        </h2>

        {addCard ? (
          <p className="text-[18px] font-medium text-muted text-center mt-3 mb-4">
            Kindly Add your debit or credit card details.
          </p>
        ) : (
          <p className="text-muted text-lg font-medium text-center mt-3 mb-4">
            Kindly enter your debit or credit card details for processing.
          </p>
        )}

        {addCard ? (
          <div className="w-full flex flex-col items-center gap-5 mt-10">
            <div className="w-full flex flex-col items-start gap-1 lg:w-[635px]">
              <label htmlFor="cardHolderName" className="font-medium text-sm">
                Card Holder Name
              </label>
              <input
                type="text"
                id="cardHolderName"
                name="cardHolderName"
                placeholder="John Smith"
                className="border border-line w-full bg-white rounded-full px-6 py-4 text-sm text-muted outline-none"
              />
            </div>

            <div className="w-full lg:w-[635px] mt-4">
              <label htmlFor="cardDetails" className="font-medium text-sm">
                Card Details
              </label>
              <CardElement className="w-full bg-white rounded-full px-6 py-4 text-sm text-muted outline-none" />
            </div>

            <div className="w-full lg:w-[635px] mt-2">
              <button
                type="button"
                onClick={handleAddCardFalse}
                className="py-3.5 px-10 rounded-full w-full blue-bg text-white font-bold text-base"
              >
                {loading ? <ButtonLoader /> : "Save"}
              </button>
            </div>
          </div>
        ) : (
          <div className="w-full mt-10 grid grid-cols-1 lg:grid-cols-2 gap-x-12 gap-y-8 padding-x">
            <div className="flex justify-center lg:justify-end">
              <div
                className={`relative rounded-3xl p-6 lg:p-7 xl:pt-20 xl:px-10 flex flex-col gap-1 w-full lg:w-[500px] bg-white border border-line`}
              >
                <div className="w-full absolute top-4 right-4">
                  <span
                    className={`blue-bg text-white px-6 lg:px-10 py-2.5 rounded-full text-center font-medium text-sm float-end`}
                  >
                    {plan?.planType}
                  </span>
                </div>
                <h3 className={`text-ink tracking-tight font-bold text-4xl lg:text-[81px]`}>
                  <span className="text-[22px] relative -top-2.5 lg:-top-10">
                    $
                  </span>
                  <span className="mx-1">{plan?.title}</span>
                  <span className="text-[22px]">/ {plan?.duration}</span>
                </h3>
                <ul className={`bg-white px-4 rounded-xl`}>
                  {plan?.features?.map((p, index) => {
                    return (
                      <li
                        key={index}
                        className="flex items-center w-full gap-2 my-5"
                      >
                        <div className="w-[17px] h-[17px] blue-bg p-1 rounded-full block">
                          <FaCheck className="text-white w-full h-full" />
                        </div>

                        <span className="text-base">{p}</span>
                      </li>
                    );
                  })}
                </ul>
              </div>
            </div>

            <div>
              <h3 className="text-[22px] font-bold text-ink tracking-tight">
                Payment Method
              </h3>
              <div className="w-full flex items-center justify-between mt-4">
                <p className="text-base font-normal">Credit/Debit Card</p>
                <p className="text-base font-normal">
                  Total Amount:{" "}
                  <span className="blue-text font-bold text-[24px]">
                    ${plan?.title}
                  </span>{" "}
                  <span className="text-[12px]">/month</span>
                </p>
              </div>

              <div className="w-full my-4">
                <button
                  type="button"
                  onClick={() => handleAddCardTrue()}
                  className="flex items-center bg-white rounded-full px-6 py-3.5 justify-between w-full"
                >
                  <div className="flex items-center gap-3">
                    <img
                      src={
                        showCard
                          ? "/mastercard-icon.png"
                          : "/credit-card-icon.png"
                      }
                      alt="credit-card-icon"
                      className={`${
                        showCard
                          ? "w-[24.79px] h-[15.33px]"
                          : "w-[20px] h-[20px]"
                      }`}
                    />
                    <span className="text-sm font-normal text-muted">
                      {showCard
                        ? `**** **** **** 1234`
                        : `**** **** **** ${
                            userProfile?.stripeCustomer?.paymentMethod?.last4
                              ? userProfile?.stripeCustomer?.paymentMethod
                                  ?.last4
                              : "1234"
                          }`}
                    </span>
                  </div>
                  <MdOutlineKeyboardArrowRight className="text-2xl light-blue-text" />
                </button>
              </div>

              <button
                type="button"
                // disabled={!showCard || isProcessing}
                onClick={handleSubscribePlan}
                className="py-3 px-10 rounded-full w-full blue-bg text-white font-bold text-base"
              >
                {isProcessing ? <ButtonLoader /> : "Continue"}
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Success Modal */}
      {showSuccessModal && (
        <Overlay className="fixed top-0 left-0 z-50 w-full h-full bg-[#00000040] flex justify-center items-center">
          <div className="bg-white border border-line w-full lg:w-[440px] rounded-3xl p-5 flex flex-col items-center justify-center py-12 relative">
            <button
              onClick={handleCloseInfoModal}
              className="w-6 h-6 rounded-full bg-gray-100 absolute top-5 right-5 p-1"
            >
              <IoClose className="w-full h-full" />
            </button>
            <div className="w-[69.67px] h-[69.67px] blue-bg rounded-full p-5">
              <FaCheck className="text-white w-full h-full" />
            </div>
            <h3 className="text-xl font-bold">Subscription Successful</h3>
            <p>Your subscription has been successfully activated!</p>
          </div>
        </Overlay>
      )}
    </div>
  );
};

export default AddPaymentPage;

const PostBoostedSuccessModal = ({ onclick }) => {
  return (
    <Overlay
      className={`w-full h-screen fixed inset-0 z-50 bg-[rgba(0,0,0,0.5)] flex items-center justify-center padding-x`}
    >
      <div className="w-full bg-white border border-line lg:w-[440px] h-[244px] rounded-3xl flex flex-col items-center justify-center relative gap-2">
        <button
          type="button"
          onClick={onclick}
          className="w-[30px] h-[30px] bg-gray-200 absolute top-4 right-4 rounded-full p-1"
        >
          <IoClose className="w-full h-full" />
        </button>
        <div className="w-[69.67px] h-[69.67px] rounded-full blue-bg flex items-center justify-center p-3.5">
          <FaCheck className="w-full h-full text-white" />
        </div>
        <span className="text-[20px] font-bold blue-text">
          Congratulations, John Smith
        </span>
        <span className="text-base font-normal text-muted">
          Your've successfully subscribed to the plan 2.
        </span>
      </div>
    </Overlay>
  );
};
