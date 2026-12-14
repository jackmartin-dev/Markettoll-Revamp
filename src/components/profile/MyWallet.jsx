import React, { useContext, useEffect, useState } from "react";
import { FiArrowDownLeft, FiArrowUpRight, FiChevronRight, FiCreditCard, FiHome, FiPlus } from "react-icons/fi";
import WithdrawFundModal from "./WithdrawFundModal";
import AddFundModal from "./AddFundModal";
import { AuthContext } from "../../context/authContext";
import axios from "axios";
import { BASE_URL } from "../../api/api";
import { useStripe, useElements, CardElement } from "@stripe/react-stripe-js";
import { toast } from "react-toastify";
import SettingsAddBankAccount from "../../pages/settings/SettingsAddBankAccount";
import { useNavigate } from "react-router-dom";

const MyWallet = () => {
  const { user, userProfile, fetchUserProfile } = useContext(AuthContext);
  const [connectCard, setConnectCard] = useState(
    userProfile?.stripeCustomer?.id &&
      userProfile.stripeCustomer.paymentMethod.id
      ? false
      : true
  );
  const [cardAdded, setCardAdded] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [showFundModal, setShowFundModal] = useState(false);
  const [WalletInfo, setWalletInfo] = useState(0);
  const [transactionHistory, setTransactionHistory] = useState([]);
  const stripe = useStripe();
  const elements = useElements();
  const navigate = useNavigate();
  console.log(userProfile, "user");
  const handleTogglwWithdrawModal = () => {
    setShowModal(!showModal);
  };

  const handleConnectCard = () => {
    setConnectCard(!connectCard);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (!stripe || !elements) {
        console.log("Stripe.js has not loaded yet.");
        toast.error("Something went wrong.");
        return;
      }

      const cardElement = elements.getElement(CardElement);

      if (!cardElement) {
        console.error("CardElement is not rendered.");
        toast.error("Something went wrong.");
        return;
      }

      const { error, paymentMethod } = await stripe.createPaymentMethod({
        type: "card",
        card: cardElement,
      });

      if (error) {
        console.error(error);
        if (error?.decline_code === "live_mode_test_card") {
          toast.error("Please provide a valid card details");
        } else {
          toast.error("Error processing payment method: " + error.message);
        }
        return;
      }

      // console.log("PaymentMethod Created:", paymentMethod.id);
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
          }
        } catch (error) {
          setConnectCard(false);
          console.log(
            "error while adding paymentMethodId >>",
            error?.response?.data
          );
          toast.error(error?.response?.data?.message);
        }
      }
    } catch (error) {
      console.log("err while adding card >>>", error);
      toast.error(error?.response?.data?.message || error.message || "Something went wrong");
    }
  };

  const fetchTransactionhistory = async () => {
    try {
      const res = await axios.get(
        `${BASE_URL}/${
          userProfile.role != "influencer"
            ? "users/transaction-history?page=1"
            : "influencer/my-payouts"
        }`,
        {
          headers: user?.token ? { Authorization: `Bearer ${user.token}` } : {},
        }
      );
      setTransactionHistory(res?.data?.data);
      // console.log(res);
    } catch (error) {
      console.log(
        "erro while fetching transaction history >>>",
        error?.response?.data
      );
    }
  };

  const fetchWalletInformation = async () => {
    try {
      const res = await axios.get(`${BASE_URL}/influencer/my-wallet?page=1`, {
        headers: user?.token ? { Authorization: `Bearer ${user.token}` } : {},
      });
      setWalletInfo(res?.data?.data?.amount);
      console.log(res, "wallet res");
    } catch (error) {
      console.log(
        "erro while fetching transaction history >>>",
        error?.response?.data
      );
    }
  };

  useEffect(() => {
    fetchWalletInformation();
    fetchTransactionhistory();
  }, [showModal, showFundModal]);

  const handleToggleAddFundModal = () => {
    setShowFundModal(!showFundModal);
    if (!showFundModal) {
      fetchTransactionhistory();
    }
  };
  console.log(WalletInfo);

  const isClient = user.role == "client";
  const savedCard =
    userProfile?.stripeCustomer?.id && userProfile.stripeCustomer.paymentMethod.id
      ? userProfile.stripeCustomer.paymentMethod
      : null;
  const bank = userProfile?.stripeConnectedAccount?.external_account;
  const row = "surface flex w-full items-center gap-3 p-4 text-left";
  const icon = "grid h-11 w-11 shrink-0 place-items-center rounded-full bg-brand-soft text-xl text-brand-deep";

  const createConnectedAccount = async () => {
    try {
      const res = await fetch(`${BASE_URL}/stripe/setup-stripe`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${user?.token}`,
        },
      });

      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.message || "Something went wrong");
      }

      const data = await res.json();
      window.open(data?.data?.url, "_blank");
    } catch (error) {
      toast.error(error?.response?.data?.message || `Error: ${error.message}`);
    }
  };

  return (
    <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-6">
      <div className="min-w-0 space-y-4">
        <section className="rounded-[28px] bg-gradient-to-br from-brand-night via-brand-deep to-brand p-5 text-white shadow-float sm:p-7">
          <p className="text-sm text-white/70">Available balance</p>
          <p className="mt-1 break-all text-4xl font-black tracking-tight sm:text-5xl">
            ${userProfile?.role == "user" ? userProfile?.walletBalance : WalletInfo}
            <span className="ml-2 text-base font-medium text-white/70">USD</span>
          </p>
          <div className="mt-5 flex gap-3">
            {isClient && (
              <button type="button" onClick={handleToggleAddFundModal} className="btn flex-1 bg-white text-brand-deep">
                <FiPlus /> Add funds
              </button>
            )}
            <button type="button" onClick={handleTogglwWithdrawModal} className="btn flex-1 bg-white/15 text-white">
              <FiArrowUpRight /> Withdraw
            </button>
          </div>
        </section>

        {userProfile?.role != "influencer" &&
          (savedCard ? (
            <button type="button" onClick={handleConnectCard} className={row}>
              <span className={icon}>
                <FiCreditCard />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-xs text-muted">Connected card</span>
                <span className="block font-bold">**** **** **** {savedCard.last4}</span>
              </span>
            </button>
          ) : !connectCard ? (
            <button type="button" onClick={handleConnectCard} className={row}>
              <span className={icon}>
                <FiCreditCard />
              </span>
              <span className="flex-1 font-bold">Add a debit or credit card</span>
              <FiChevronRight className="text-muted" />
            </button>
          ) : (
            <form onSubmit={handleSubmit} className="surface space-y-4 p-5">
              <h2 className="section-title">Connect a card</h2>
              <label className="block text-sm font-bold">
                Card holder name
                <input type="text" name="cardHolderName" placeholder="John Smith" className="field mt-1.5 font-normal" />
              </label>
              <div className="text-sm font-bold">
                Card details
                <CardElement className="field mt-1.5 !py-3.5 font-normal" />
              </div>
              <button type="submit" className="btn-primary w-full !py-3">
                Save card
              </button>
            </form>
          ))}

        {userProfile?.role == "influencer" &&
          (!bank?.routingNumber ? (
            <button type="button" onClick={createConnectedAccount} className={row}>
              <span className={icon}>
                <FiHome />
              </span>
              <span className="flex-1">
                <span className="block font-bold">Add your bank</span>
                <span className="block text-xs text-muted">Create a connected account</span>
              </span>
              <FiChevronRight className="text-muted" />
            </button>
          ) : (
            <div className={row}>
              <span className={icon}>
                <FiHome />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-xs text-muted">Bank account</span>
                <span className="block font-bold">**** **** **** {bank?.last4}</span>
              </span>
            </div>
          ))}
      </div>

      <section className="surface min-w-0 p-5">
        <h2 className="section-title">Withdrawal history</h2>
        {transactionHistory?.length > 0 ? (
          <ul className="mt-2 divide-y divide-line">
            {transactionHistory.map((history, index) => {
              const credit = history?.type == "credit";
              return (
                <li key={index} className="flex items-center gap-3 py-3">
                  <span
                    className={`grid h-10 w-10 shrink-0 place-items-center rounded-full ${
                      credit ? "bg-emerald-50 text-emerald-700" : "bg-canvas text-muted"
                    }`}
                  >
                    {credit ? <FiArrowDownLeft /> : <FiArrowUpRight />}
                  </span>
                  <span className="flex-1">
                    <span className="block text-sm font-bold">{credit ? "Credit" : "Debit"}</span>
                    <span className="block text-xs text-muted">
                      {history?.createdAt ? new Date(history.createdAt).toLocaleDateString("en-GB") : "N/A"}
                    </span>
                  </span>
                  <span className={`font-black ${credit ? "text-emerald-700" : ""}`}>
                    ${history?.amount?.toFixed(2)}
                  </span>
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="py-8 text-center text-sm text-muted">No transactions yet.</p>
        )}
      </section>

      <WithdrawFundModal showModal={showModal} setShowModal={setShowModal} onclick={handleTogglwWithdrawModal} />
      <AddFundModal
        showFundModal={showFundModal}
        setShowFundModal={setShowFundModal}
        onclick={handleToggleAddFundModal}
        currentBalance={userProfile?.walletBalance}
      />
    </div>
  );
};

export default MyWallet;
