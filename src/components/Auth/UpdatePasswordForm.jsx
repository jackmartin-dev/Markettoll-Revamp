import React, { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useFormik } from "formik";
import axios from "axios";
import { BASE_URL } from "../../api/api";
import Cookies from "js-cookie";
import { toast } from "react-toastify";
import ButtonLoader from "../Global/ButtonLoader";
import AuthLayout from "./AuthLayout";
import AuthField from "./AuthField";

const validate = (values) => {
  const errors = {};

  if (!values.password) {
    errors.password = "Required";
  }

  if (!values.confirmPassword) {
    errors.confirmPassword = "Required";
  } else if (values.password !== values.confirmPassword) {
    errors.confirmPassword = "Passwords do not match";
  }

  return errors;
};

const UpdatePasswordForm = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const location = useLocation();
  // console.log(location);

  const formik = useFormik({
    initialValues: {
      password: "",
      confirmPassword: "",
    },
    validate,
    onSubmit: async (values, { resetForm }) => {
      if (!location?.state?.email) {
        toast.error("Email is missing.");
        return;
      }
      setLoading(true);
      // const userEmail = JSON.parse(Cookies.get("user-email"));
      try {
        const res = await axios.put(
          `${BASE_URL}/users/forgot-password-update-password`,
          { password: values.password, email: location?.state?.email },
          { headers: { "Content-Type": "application/json" } }
        );
        navigate("/password-updated");
        resetForm();
        console.log("Password update api res >>>>>", res);
        toast.success(res?.data?.message);
      } catch (error) {
        console.log("password update error >>>>", error);
        toast.error(error?.response?.data?.message || "Something went wrong");
        resetForm();
      } finally {
        setLoading(false);
      }
    },
  });
  return (
    <AuthLayout back="/forgot-password" title="Set a new password" text={`For ${location?.state?.email || "your account"}.`}>
      <form onSubmit={formik.handleSubmit} className="space-y-4">
        <AuthField {...formik.getFieldProps("password")} label="Password" type="password" placeholder="Enter password" autoComplete="new-password" error={formik.errors.password} />
        <AuthField {...formik.getFieldProps("confirmPassword")} label="Confirm password" type="password" placeholder="Repeat password" autoComplete="new-password" error={formik.errors.confirmPassword} />
        <button type="submit" className="btn-primary h-12 w-full !text-base">
          {loading ? <ButtonLoader /> : "Update password"}
        </button>
      </form>
    </AuthLayout>
  );
};

export default UpdatePasswordForm;
