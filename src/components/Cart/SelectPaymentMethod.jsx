import React, { useContext, useState } from "react";
import { CartProductContext } from "../../context/cartProductContext";
import { AuthContext } from "../../context/authContext";
import { BASE_URL } from "../../api/api";
import axios from "axios";
import { toast } from "react-toastify";
import { CardElement, useElements, useStripe } from "@stripe/react-stripe-js";
import { PageBack } from "../ui/PageHeader";
import { FiCreditCard, FiPlus, FiPocket } from "react-icons/fi";
import Modal from "../ui/Modal";
import ChoiceCard from "./ChoiceCard";
import { money } from "../ui/listing";

const SelectPaymentMethod = ({ onclick }) => {
  const [state, setState] = useState(false);
  const [openFundModal, setOpenFundMOdal] = useState(false);
  const { data, setData } = useContext(CartProductContext);
  const { userProfile } = useContext(AuthContext);
  const last4 = userProfile?.stripeCustomer?.paymentMethod?.last4;

  const handleToggleState = () => setState(!state);
  const handleToggleFundModal = () => setOpenFundMOdal(!openFundModal);
  const select = (method) => setData({ ...data, paymentMethod: method });

  return (
    <div className="space-y-3">
      <PageBack onClick={onclick} />
      <h2 className="section-title">How would you like to pay?</h2>

      <ChoiceCard
        name="paymentMethod"
        icon={FiCreditCard}
        title="Card"
        text={last4 ? `Ending ${last4}` : "Add a debit or credit card below"}
        checked={data?.paymentMethod === "Card"}
        onSelect={() => select("Card")}
      />
      <ChoiceCard
        name="paymentMethod"
        icon={FiPocket}
        title="Wallet"
        text={`Balance $${money(userProfile?.walletBalance)}`}
        checked={data?.paymentMethod === "Pay via wallet"}
        onSelect={() => select("Pay via wallet")}
      >
        <button type="button" onClick={handleToggleFundModal} className="btn-secondary !py-2">
          Add funds
        </button>
      </ChoiceCard>

      {!last4 && (
        <button
          type="button"
          onClick={handleToggleState}
          className="flex w-full items-center justify-center gap-2 rounded-full border-2 border-dashed border-line py-4 text-sm font-bold text-brand-deep transition hover:border-brand hover:bg-brand-soft"
        >
          <FiPlus /> Add debit or credit card
        </button>
      )}

      <AddPaymentMethod state={state} onclick={handleToggleState} />
      <AddFund state={openFundModal} onclick={handleToggleFundModal} />
    </div>
  );
};

export default SelectPaymentMethod;

const AddPaymentMethod = ({ state, onclick }) => {
  const stripe = useStripe();
  const elements = useElements();
  const { user, fetchUserProfile, userProfile } = useContext(AuthContext);
  const [isProcessing, setIsProcessing] = useState(false);
  const [addCard, setAddCard] = useState(false);
  // console.log("userProfile >>>", userProfile);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsProcessing(true);
    try {
      if (!stripe || !elements) {
        console.log("Stripe.js has not loaded yet.");
        return;
      }

      const cardElement = elements.getElement(CardElement);

      if (!cardElement) {
        console.error("CardElement is not rendered.");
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

      if (paymentMethod?.id) {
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

          // console.log("paymentMethodId added >>>", response);
          if (response?.data?.success) {
            fetchUserProfile();
            setAddCard(!addCard);
            onclick();
          }
        } catch (error) {
          // setConnectCard(false);
          console.log(
            "error while adding paymentMethodId >>",
            error?.response?.data
          );
          onclick();
          toast.error(error?.response?.data?.message);
        }
      }
    } catch (error) {
      console.log("err while adding card >>>", error);
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <Modal open={state} onClose={onclick} title="Add your card" description="Debit or credit card." className="max-w-lg">
      <form onSubmit={handleSubmit} className="space-y-4">
        <label className="block text-sm font-bold">
          Card holder name
          <input type="text" name="cardHolderName" placeholder="John Smith" className="field mt-1.5 font-normal" />
        </label>
        <div>
          <p className="mb-1.5 text-sm font-bold">Card details</p>
          <CardElement className="w-full rounded-full border border-line bg-white px-5 py-4" />
        </div>
        <button type="submit" disabled={isProcessing} className="btn-primary w-full !py-3">
          {isProcessing ? "Saving..." : "Save card"}
        </button>
      </form>
    </Modal>
  );
};

const AddFund = ({ state, onclick }) => {
  const { user, userProfile, fetchUserProfile } = useContext(AuthContext);
  const [loading, setLoading] = useState(false);
  const [amount, setAmount] = useState("");

  const addFunds = async () => {
    setLoading(true);
    try {
      const res = await axios.post(
        `${BASE_URL}/stripe/add-funds-to-wallet`,
        { amount },
        {
          headers: {
            Authorization: `Bearer ${user?.token}`,
            "Content-Type": "application/json",
          },
        }
      );
      console.log("Add fund res >>>>>", res);
      if (res.status == 201) {
        onclick();
        fetchUserProfile();
      }
    } catch (error) {
      toast.error(error.response.data.message);
      console.log("add fund err >>>>>", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal open={state} onClose={onclick} title="Add funds" description={`Wallet balance $${money(userProfile?.walletBalance)}`}>
      <label className="block text-sm font-bold">
        Amount
        <span className="field mt-1.5 flex items-center gap-2 font-normal">
          <span className="font-bold text-brand-deep">$</span>
          <input
            type="text"
            name="amount"
            inputMode="decimal"
            placeholder="120"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            className="w-full bg-transparent outline-none"
          />
        </span>
      </label>
      <button type="button" onClick={addFunds} disabled={loading} className="btn-primary mt-4 w-full !py-3">
        {loading ? "Adding..." : "Add funds"}
      </button>
    </Modal>
  );
};
