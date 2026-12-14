import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useFormik } from "formik";
import axios from "axios";
import { BASE_URL } from "../../api/api";
import { toast } from "react-toastify";
import ButtonLoader from "../Global/ButtonLoader";
import AuthLayout from "./AuthLayout";
import AuthField from "./AuthField";
import { FiMail } from "react-icons/fi";

const validate = (values) => {
  const errors = {};

  if (!values.email) {
    errors.email = "Required";
  } else if (!/^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,4}$/i.test(values.email)) {
    errors.email = "Invalid email address";
  }

  return errors;
};

const ForgotPasswordForm = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  const formik = useFormik({
    initialValues: {
      email: "",
    },
    validate,
    onSubmit: async (values, { resetForm }) => {
      setLoading(true);
      try {
        const res = await axios.post(
          `${BASE_URL}/users/forgot-password-send-email-otp`,
          { email: values.email }
        );
        console.log("verify email res >>>>>>", res);
        toast.success(res?.data?.message);
        navigate("/verify-otp", {
          state: {
            from: "forgot-password",
            type: "forgot-password",
            email: values.email,
          },
        });
      } catch (error) {
        toast.error(error?.response?.data?.message || "Failed to send OTP");
        console.log("Verify email err >>>>", error);
      } finally {
        setLoading(false);
      }
      resetForm();
    },
  });

  return (
    <AuthLayout back="/login" title="Forgot your password?" text="Enter your email and we will send you a code to reset it.">
      <form onSubmit={formik.handleSubmit} className="space-y-4">
        <AuthField
          {...formik.getFieldProps("email")}
          label="Email"
          icon={FiMail}
          type="email"
          placeholder="johnsmith@gmail.com"
          autoComplete="email"
          error={formik.touched.email && formik.errors.email}
        />
        <button type="submit" disabled={loading} className="btn-primary h-12 w-full !text-base">
          {loading ? <ButtonLoader /> : "Send code"}
        </button>
      </form>
    </AuthLayout>
  );
};

export default ForgotPasswordForm;
