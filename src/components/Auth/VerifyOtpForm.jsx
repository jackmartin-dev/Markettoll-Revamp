import React, { useContext, useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useFormik } from "formik";
import axios from "axios";
import { BASE_URL } from "../../api/api";
import { toast } from "react-toastify";
import { AuthContext } from "../../context/authContext";
import ButtonLoader from "../Global/ButtonLoader";
import AuthLayout from "./AuthLayout";

const VerifyOtpForm = () => {
  const navigate = useNavigate();
  const location = useLocation();
  // console.log("location >>>", location?.state);
  const previousPage = location.state?.from || "/";
  const verificationType = location.state?.type;
  const { setVerificationStatus } = useContext(AuthContext);
  const data = JSON.parse(localStorage.getItem("user")) || null;
  // console.log("user data >>", data);
  const { user } = useContext(AuthContext);
  // console.log("user >>", user);

  const [otp, setOtp] = useState("");
  const [timer, setTimer] = useState(60);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let interval;
    if (timer > 0) {
      interval = setInterval(() => setTimer((prev) => prev - 1), 1000);
    } else {
      clearInterval(interval);
    }
    return () => clearInterval(interval);
  }, [timer]);

  // const handleOtpKeyDown = (e, index) => {
  //   if (e.key === "Backspace" && otp[index] === "" && index > 0) {
  //     document.getElementById(`otp-${index - 1}`).focus();
  //   }
  // };

  // const handleOtpChange = (value, index) => {
  //   if (/^\d?$/.test(value)) {
  //     const updatedOtp = [...otp];
  //     updatedOtp[index] = value;
  //     setOtp(updatedOtp);

  //     if (value && index < otp.length - 1) {
  //       document.getElementById(`otp-${index + 1}`).focus();
  //     }
  //   }
  // };

  const handleOtpPaste = (e) => {
    const pastedData = e.clipboardData.getData("Text").slice(0, 4);
    if (/^\d{4}$/.test(pastedData)) {
      const updatedOtp = [...pastedData];
      setOtp(updatedOtp);

      document.getElementById(`otp-3`).focus();
    }
  };

  const handleNavigateToBack = () => {
    if (previousPage === "verify-otp") {
      navigate("/forgot-password");
    } else if (previousPage === "review-profile") {
      navigate("/review-profile");
    } else if (previousPage === "forgot-password") {
      navigate("/forgot-password");
    } else {
      navigate("/");
    }
  };

  const validate = () => {
    const errors = {};
    if (!otp) {
      errors.otp = "Please enter the OTP";
    }
    if (otp.length < 4 || otp?.length > 4) {
      errors.otp = "OTP must contain 4 digits.";
    }
    return errors;
  };

  const formik = useFormik({
    initialValues: {},
    validate,
    onSubmit: async (_, { resetForm }) => {
      if (!location?.state?.from === "forgot-password" && !user) {
        toast.error("Something went wrong.");
        return;
      }
      setLoading(true);
      const endpoint =
        verificationType === "email"
          ? `${BASE_URL}/users/verify-email-verify-email-otp`
          : verificationType === "forgot-password"
          ? `${BASE_URL}/users/forgot-password-verify-email-otp`
          : `${BASE_URL}/users/verify-phone-number-verify-sms-otp`;
      try {
        const res = await axios.post(
          endpoint,
          { otp: otp, email: location?.state?.email },

          location?.state?.from === "forgot-password"
            ? {}
            : {
                headers: {
                  Authorization: `Bearer ${data?.token}`,
                  "Content-Type": "application/json",
                },
              }
        );
        resetForm();
        setOtp(["", "", "", ""]);
        toast.success(res?.data?.message);
        setVerificationStatus((prev) => ({
          ...prev,
          [verificationType]: true,
        }));
        if (previousPage == "forgot-password") {
          navigate("/update-password", {
            state: { email: location?.state?.email },
          });
        } else {
          navigate("/review-profile");
        }
      } catch (error) {
        // console.error(
        //   "verify phone OTP error >> ",
        //   error?.response?.data?.message
        // );
        toast.error(error?.response?.data?.message);
      } finally {
        setLoading(false);
      }
    },
  });

  const handleResendOtp = async () => {
    if (location?.state?.from === "forgot-password") {
      try {
        const res = await axios.post(
          `${BASE_URL}/users/forgot-password-send-email-otp`,
          { email: location?.state?.email },
          {
            headers: {
              Authorization: `Bearer ${user?.token}`,
            },
          }
        );
        // console.log("verify email resend otp res >> ", res);
        toast.success(res?.data?.message);
        setTimer(60);
      } catch (error) {
        console.log("verify email resend otp err  >> ", error);
        toast.error(error?.response?.data?.message);
      }
    } else {
      const endpoint =
        verificationType === "email"
          ? `${BASE_URL}/users/verify-email-send-email-otp`
          : `${BASE_URL}/users/verify-phone-number-send-sms-otp`;

      try {
        const res = await axios.post(
          endpoint,
          {},
          {
            headers: {
              Authorization: `Bearer ${user?.token}`,
            },
          }
        );
        // console.log("verify email resend otp res >> ", res);
        toast.success(res?.data?.message);
        setTimer(60);
      } catch (error) {
        // console.log("verify email resend otp err  >> ", error);
        toast.error(error?.response?.data?.message);
      }
    }
  };

  return (
    <AuthLayout
      back={handleNavigateToBack}
      title="Check your code"
      text={`Enter the code that we sent to your ${verificationType === "email" || verificationType === "forgot-password" ? "email" : "phone number"}.`}
    >
      <form onSubmit={formik.handleSubmit} onPaste={handleOtpPaste} className="space-y-4">
        <input
          type="text"
          name="otp"
          id="otp"
          aria-label="Verification code"
          inputMode="numeric"
          autoComplete="one-time-code"
          maxLength="4"
          value={otp}
          onChange={(e) => setOtp(e.target.value)}
          className="field h-16 !rounded-full text-center !text-3xl font-black tracking-[0.6em] text-brand-deep"
        />
        {formik.errors.otp && <p className="pl-4 text-xs text-sale">{formik.errors.otp}</p>}
        <p className="text-sm text-muted">
          Didn’t receive the code?{" "}
          <button type="button" onClick={handleResendOtp} disabled={timer > 0} className="font-bold text-brand-deep disabled:opacity-50">
            Resend {timer > 0 && `in ${timer}`}
          </button>
        </p>
        <button type="submit" className="btn-primary h-12 w-full !text-base">
          {loading ? <ButtonLoader /> : "Verify"}
        </button>
      </form>
    </AuthLayout>
  );
};

export default VerifyOtpForm;
