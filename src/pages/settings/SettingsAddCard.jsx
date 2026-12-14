import { FiCreditCard, FiPlus } from "react-icons/fi";
import { ActionRow, Field, Panel } from "../../components/Settings/ui";
import React, { useContext, useState } from "react";
import { AuthContext } from "../../context/authContext";
import { CardElement, useElements, useStripe } from "@stripe/react-stripe-js";
import { toast } from "react-toastify";
import { BASE_URL } from "../../api/api";
import ButtonLoader from "../../components/Global/ButtonLoader";
import axios from "axios";
import { useNavigate } from "react-router-dom";

const SettingsAddCard = () => {
  const { user, userProfile, fetchUserProfile } = useContext(AuthContext);
  const [isCardAdded, setIsCardAdded] = useState(false);
  const elements = useElements();
  const stripe = useStripe();
  const [paymentMethodId, setPaymentMethodId] = useState(null);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleOpenForm = () => {
    setIsCardAdded(!isCardAdded);
  };

  const handleAddCardFalse = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (!stripe || !elements) {
        console.log("Stripe.js has not loaded yet.");
        toast.error("Something went wrong");
        return;
      }

      const cardElement = elements.getElement(CardElement);

      if (!cardElement) {
        console.error("CardElement is not rendered.");
        toast.error("Something went wrong");
        return;
      }

      const { error, paymentMethod } = await stripe.createPaymentMethod({
        type: "card",
        card: cardElement,
      });

      if (error) {
        // console.error(error);
        toast.error("Error processing payment method: " + error.message);
        return;
      }

      //   console.log("PaymentMethod Created:", paymentMethod.id);
      const paymentMethodId = paymentMethod.id;
      setPaymentMethodId(paymentMethodId);
      if (paymentMethodId) {
        try {
          const response = await axios.post(
            `${BASE_URL}/stripe/customer-card`,
            {
              paymentMethodId: paymentMethodId,
            },
            {
              headers: {
                Authorization: `Bearer ${user?.token}`,
              },
            }
          );

          // console.log("subscription purchased >>>", response);
          if (response?.data?.success) {
            fetchUserProfile();
            handleOpenForm();
            toast.success("Card added successfully");
            navigate(-1);
          }
        } catch (error) {
          // console.log("error while adding payment method id >>", error);
          toast.error(error?.response?.data?.message);
        }
      } else {
        toast.error("Something went wrong");
      }
    } catch (error) {
      //   console.log("err while adding card >>>", error?.response?.data);
      toast.error(error?.response?.data?.message);
      handleOpenForm();
    } finally {
      setLoading(false);
    }
  };
  const savedCard = userProfile?.stripeCustomer?.paymentMethod;

  return (
    <div>
      {isCardAdded ? (
        <Panel title="Add a card">
          <form onSubmit={handleAddCardFalse} className="space-y-4">
            <Field label="Card holder name" placeholder="John Smith" required autoComplete="cc-name" />
            <div className="text-sm font-bold">
              Card details
              <CardElement className="field mt-1.5 !py-3.5 font-normal" />
            </div>
            <button type="submit" disabled={loading} className="btn-primary w-full !py-3">
              {loading ? <ButtonLoader /> : "Add card"}
            </button>
          </form>
        </Panel>
      ) : (
        <>
          <ActionRow
            Icon={FiCreditCard}
            title={savedCard?.id ? `**** **** **** ${savedCard?.last4 || ""}` : "Add a credit or debit card"}
            text={savedCard?.id ? "Your saved card" : "Used to pay for orders and plans"}
            onClick={handleOpenForm}
            disabled={Boolean(savedCard?.id)}
          />
          {savedCard?.id && (
            <div className="mt-2 flex justify-end">
              <button type="button" onClick={handleOpenForm} className="btn-secondary !py-2 text-sm">
                <FiPlus /> Add another card
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default SettingsAddCard;
