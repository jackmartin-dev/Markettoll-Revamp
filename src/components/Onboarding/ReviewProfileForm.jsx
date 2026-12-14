import React, { useContext, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import Cookies from "js-cookie";
import axios from "axios";
import { BASE_URL } from "../../api/api";
import { AuthContext } from "../../context/authContext";
import { toast } from "react-toastify";
import AuthLayout from "../Auth/AuthLayout";
import { FiCheck, FiMail, FiPhone } from "react-icons/fi";

const ReviewProfileForm = () => {
  const navigate = useNavigate();
  const data = JSON.parse(localStorage.getItem("user")) || null;
  // console.log("Cookies data >>>>>", data?.token);
  const { verificationStatus, setVerificationStatus } = useContext(AuthContext);

  const handleVerifyEmail = async () => {
    try {
      const res = await axios.post(
        `${BASE_URL}/users/verify-email-send-email-otp`,
        {},
        {
          headers: {
            Authorization: `Bearer ${data?.token}`,
          },
        }
      );
      // console.log("verify email otp res >> ", res);
      if (res.status == 200) {
        navigate("/verify-otp", {
          state: { from: "review-profile", type: "email" },
        });
      } else {
        toast.error("Something went wrong.");
      }
    } catch (error) {
      // console.log("verify email otp err  >> ", error);
      toast.error(error?.response?.data?.message || "Something went wrong.");
    }
  };

  const handleVerifyPhoneNumber = async () => {
    try {
      const res = await axios.post(
        `${BASE_URL}/users/verify-phone-number-send-sms-otp`,
        {},
        {
          headers: {
            Authorization: `Bearer ${data?.token}`,
          },
        }
      );
      // console.log("verify phone otp res >> ", res);
      if (res.status == 200) {
        navigate("/verify-otp", {
          state: { from: "review-profile", type: "phone" },
        });
      } else {
        toast.error("Something went wrong.");
      }
    } catch (error) {
      // console.log("verify phone otp err  >> ", error);
      toast.error(error?.response?.data?.message || "Something went wrong");
    }
  };

  const channel = (done, Icon, title, value, onClick) => (
    <button
      type="button"
      onClick={onClick}
      className={`flex w-full items-center gap-4 rounded-3xl border p-4 text-left transition ${
        done ? "border-emerald-200 bg-emerald-50" : "border-line bg-white hover:border-brand"
      }`}
    >
      <span className={`grid h-14 w-14 shrink-0 place-items-center rounded-full text-2xl text-white ${done ? "bg-emerald-600" : "bg-gradient-to-br from-brand to-brand-deep"}`}>
        {done ? <FiCheck /> : <Icon />}
      </span>
      <span className="min-w-0">
        <span className="block truncate font-bold">{title}</span>
        <span className="block truncate text-sm text-muted">{value}</span>
      </span>
    </button>
  );

  return (
    <AuthLayout title="Verify your account" text="Confirm your email and phone number.">
      <div className="space-y-3">
        {channel(verificationStatus.email, FiMail, data?.name, data?.email?.value, handleVerifyEmail)}
        {channel(verificationStatus.phone, FiPhone, "Phone number", `${data?.phoneNumber?.code}${data?.phoneNumber?.value}`, handleVerifyPhoneNumber)}
        <button
          type="button"
          onClick={() => {
            setVerificationStatus({
              email: false,
              phone: false,
            });
            navigate("/identity-verified");
          }}
          disabled={!(verificationStatus.email && verificationStatus.phone)}
          className="btn-primary h-12 w-full !text-base"
        >
          Next
        </button>
        <p className="text-center text-sm">
          Already have an account?{" "}
          <Link to="/login" className="font-bold text-brand-deep hover:underline">Log in</Link>
        </p>
        <p className="text-center text-xs text-muted">
          By registering, you accept our{" "}
          <Link to="/terms-and-conditions" className="font-bold text-brand-deep">Terms and conditions</Link>
          {" and "}
          <Link to="/privacy-policy" className="font-bold text-brand-deep">Privacy policy</Link>.
        </p>
      </div>
    </AuthLayout>
  );
};

export default ReviewProfileForm;

const AccountVerified = () => {
  const navigate = useNavigate();

  useEffect(() => {
    setTimeout(() => {
      navigate("/login");
    }, 600);

    return () => {};
  }, []);

  return (
    <AuthLayout title="Account verified" text="Your account has been verified successfully.">
      <span className="loader-track" />
    </AuthLayout>
  );
};
