import React, { useContext, useEffect, useRef, useState } from "react";
import { AuthContext } from "../../context/authContext";
import axios from "axios";
import { BASE_URL } from "../../api/api";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";
import AuthLayout from "./AuthLayout";
import AuthField from "./AuthField";
import Modal from "../ui/Modal";
import { FiPhone } from "react-icons/fi";

const AddPhoneNumberFromSocialLogin = () => {
  const [phone, setPhone] = useState("");
  const { userProfile, fetchUserProfile, user } = useContext(AuthContext);
  const [error, setError] = useState("");
  const [otpModal, setOtpModal] = useState(false);
  const toggleOtpModal = () => {
    setOtpModal(!otpModal);
  };

  const handleAddPhoneNumber = async (e) => {
    e.preventDefault();
    const user2 = JSON.parse(localStorage.getItem("user"));
    if (!phone) {
      setError("Required");
      return;
    } else if (phone?.length < 10 || phone?.length > 10) {
      setError("Phone number must contain 10 digits");
      return;
    }
    try {
      const res = await axios.post(
        `${BASE_URL}/users/update-phone-number-send-sms-otp`,
        {
          phoneNumber: {
            code: 1,
            value: phone,
          },
        },
        {
          headers: {
            Authorization: `Bearer ${user2?.token}`,
          },
        }
      );
      console.log("phone number added res >>>>>", res?.data);
      if (res?.data?.success) {
        setOtpModal(true);
      }
    } catch (error) {
      console.log("error while adding phone number >>>>", error);
    }
  };

  return (
    <>
      <AuthLayout title="Add your phone number" text="We use it to verify your account.">
        <form onSubmit={handleAddPhoneNumber} className="space-y-4">
          <AuthField label="Phone number" name="phone" icon={FiPhone} value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="Phone number" autoComplete="tel" error={error} />
          <button type="submit" className="btn-primary h-12 w-full !text-base">
            Add number
          </button>
        </form>
      </AuthLayout>
      <VerifyOtpModal otpModal={otpModal} onclick={toggleOtpModal} phone={phone} />
    </>
  );
};

export default AddPhoneNumberFromSocialLogin;

const VerifyOtpModal = ({ otpModal, onclick, phone }) => {
  const [showLoader, setShowLoader] = useState(false);
  const [otp, setOtp] = useState(["", "", "", ""]); // state to handle OTP digits
  const [timeLeft, setTimeLeft] = useState(60); // timer state
  const { user } = useContext(AuthContext);
  const inputRefs = useRef([]); // for managing input fields
  const navigate = useNavigate();

  // Move focus to the next input after entering a digit
  const handleOtpChange = (e, index) => {
    const value = e.target.value;
    if (/[^0-9]/.test(value)) return; // Allow only numbers
    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);
    // Move focus to next input if current one is filled
    if (value && index < 3) {
      inputRefs.current[index + 1].focus();
    }
  };

  // Start the countdown timer when the modal opens
  useEffect(() => {
    if (otpModal) {
      setTimeLeft(60); // Reset the timer
    }
  }, [otpModal]);

  useEffect(() => {
    if (timeLeft === 0) return;

    const timer = setInterval(() => {
      if (timeLeft > 0) {
        setTimeLeft((prev) => prev - 1);
      }
    }, 1000);

    return () => clearInterval(timer);
  }, [timeLeft]);

  // Handle OTP verification
  const handleVerifyOtp = async () => {
    setShowLoader(true);
    try {
      const res = await axios.post(
        `${BASE_URL}/users/update-phone-number-verify-sms-otp`,
        {
          phoneNumber: { code: 1, value: phone },
          otp: otp.join(""), // Joining OTP digits into a string
        },
        {
          headers: {
            Authorization: `Bearer ${user?.token}`,
          },
        }
      );
      console.log("Phone OTP verified >>>", res);
      if (res?.status == 200) {
        toast.success("Phone number verified successfully");
        navigate("/identity-verified");
      }
      setShowLoader(false);
      // Close modal after verification
      onclick();
    } catch (error) {
      console.log("Error while phone OTP verification >>>", error);
      toast.error(error?.response?.data?.message || "Somthing went wrong");
      setShowLoader(false);
    }
  };

  // Handle Resend OTP
  const handleResendOtp = async () => {
    try {
      setOtp(["", "", "", ""]); // Reset OTP
      setTimeLeft(60); // Reset timer
      const res = await axios.post(
        `${BASE_URL}/users/resend-otp`,
        { phoneNumber: { code: 1, value: phone } },
        {
          headers: {
            Authorization: `Bearer ${user?.token}`,
          },
        }
      );
      console.log("OTP resent >>>", res);
    } catch (error) {
      console.log("Error while resending OTP >>>", error);
    }
  };

  return (
    <Modal open={otpModal} onClose={onclick} title="Verification" description={`Enter the code sent to +1 ${phone}.`}>
      {showLoader ? (
        <div role="status" aria-label="Verifying" className="flex justify-center py-8">
          <span className="loader-track" />
        </div>
      ) : (
        <div className="flex flex-col items-center gap-4">
          <div className="flex justify-center gap-3">
            {otp.map((digit, index) => (
              <input
                key={index}
                type="text"
                inputMode="numeric"
                aria-label={`Digit ${index + 1}`}
                value={digit}
                onChange={(e) => handleOtpChange(e, index)}
                className="field h-14 w-14 !px-0 text-center !text-xl font-bold"
                maxLength={1}
                ref={(el) => (inputRefs.current[index] = el)}
              />
            ))}
          </div>
          <p className="text-sm text-muted">
            Didn’t receive the code?{" "}
            <button type="button" className="font-bold text-brand-deep" onClick={handleResendOtp}>
              Resend now
            </button>
          </p>
          <p className="text-xs text-muted">Time remaining: {timeLeft}s</p>
          <button type="button" className="btn-primary w-full !py-3" onClick={handleVerifyOtp}>
            Verify
          </button>
        </div>
      )}
    </Modal>
  );
};
