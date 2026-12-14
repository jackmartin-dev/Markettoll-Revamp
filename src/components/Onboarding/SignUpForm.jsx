import React, { useContext, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useFormik } from "formik";
import Cookies from "js-cookie";
import axios from "axios";
import { BASE_URL } from "../../api/api";
import SuccessModal from "../Global/SuccessModal";
import { toast } from "react-toastify";
import ButtonLoader from "../Global/ButtonLoader";
import { db, doc, setDoc } from "../../firebase/firebase";
import AuthLayout from "../Auth/AuthLayout";
import AuthField from "../Auth/AuthField";
import { FiMail, FiPhone, FiUser } from "react-icons/fi";

const validate = (values) => {
  const errors = {};

  if (!values.name) {
    errors.name = "Required";
  } else if (values.name.length > 25) {
    errors.name = "Must be 25 characters or less";
  }

  if (!values.email) {
    errors.email = "Required";
  } else if (!/^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,4}$/i.test(values.email)) {
    errors.email = "Invalid email address";
  }

  if (!values.phoneNumber.value) {
    errors.phoneNumber = "Required";
  } else if (values.phoneNumber.value.length !== 11) {
    errors.phoneNumber = "Must be 11 digits";
  }

  if (!values.password) {
    errors.password = "Required";
  } else if (values.password.length < 8) {
    errors.password = "Password must be at least 8 characters";
  } else if (!/(?=.*[a-z])/.test(values.password)) {
    errors.password = "Password must contain at least one lowercase letter";
  } else if (!/(?=.*[A-Z])/.test(values.password)) {
    errors.password = "Password must contain at least one uppercase letter";
  } else if (!/(?=.*[0-9])/.test(values.password)) {
    errors.password = "Password must contain at least one number";
  } else if (!/(?=.*[!@#$%^&*(),.?":{}|<>])/.test(values.password)) {
    errors.password = "Password must contain at least one special character";
  }

  if (!values.confirmPassword) {
    errors.confirmPassword = "Required";
  } else if (values.confirmPassword.length < 8) {
    errors.confirmPassword = "Password must be at least 8 characters";
  } else if (values.confirmPassword !== values.password) {
    errors.confirmPassword = "Passwords do not match";
  }

  return errors;
};

const SignUpForm = () => {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();
  const [showModal, setShowModal] = useState(false);
  const { state } = useLocation("");
  console.log(state?.role, "state");
  const queryParams = new URLSearchParams(location.search);
  const referralId = queryParams.get("ref");
  const type = queryParams.get("type");
  const affit = queryParams.get("affiliate");
  console.log(type, "userType1");
  const formik = useFormik({
    initialValues: {
      name: "",
      phoneNumber: {
        code: "1",
        value: "",
      },
      email: "",
      password: "",
      confirmPassword: "",
      ...((type == "affiliate" || state?.role == "influencer" || affit) && {
        role: "influencer",
      }),
    },
    validate,
    onSubmit: async (values, { resetForm }) => {
      const formattedValues = {
        name: values.name,
        email: values.email,
        phoneNumber: {
          code: values.phoneNumber.code,
          value: values.phoneNumber.value,
        },
        password: values.password,
        role: values.role,
        influencerRef: referralId,
      };
      setLoading(true);
      setError("");
      try {
        const res = await axios.post(
          `${BASE_URL}/users/email-password-signup`,
          formattedValues
        );
        console.log("Sign up res >>", res);
        Cookies.set("user", JSON.stringify(res?.data?.data));
        const newDocRef = doc(db, "status", res?.data?.data?._id);
        setDoc(newDocRef, {
          isOnline: true,
          lastSeen: new Date(),
        });
        const BlockUserRef = doc(db, "blockStatus", res?.data?.data?._id);
        setDoc(BlockUserRef, { blockedUsers: [] });
        localStorage.setItem("user", JSON.stringify(res?.data?.data));
        if (res.status == 201) {
          setShowModal(true);
          setTimeout(() => {
            setShowModal(false);
            navigate("/review-profile");
            resetForm();
          }, 1500);
        }
      } catch (error) {
        console.log("sign up err >>", error);
        setError(
          error.response?.data?.message ||
            "An error occurred. Please try again."
        );
        toast.error(error.response.data.message);
      } finally {
        setLoading(false);
      }
    },
  });
  const field = (name, props) => (
    <AuthField {...formik.getFieldProps(name)} {...props} error={formik.errors[name.split(".")[0]]} />
  );

  return (
    <AuthLayout title="Create your account" text="It takes a minute to start buying and selling.">
      <form onSubmit={formik.handleSubmit} className="space-y-3.5">
        {field("name", { label: "Name", icon: FiUser, placeholder: "John Smith", autoComplete: "name" })}
        {field("email", { label: "Email", icon: FiMail, type: "email", placeholder: "johnsmith@gmail.com", autoComplete: "email" })}
        {field("phoneNumber.value", { label: "Phone number", icon: FiPhone, placeholder: "+1 123 456 7890", autoComplete: "tel" })}
        <div className="grid gap-3.5 sm:grid-cols-2">
          {field("password", { label: "Password", type: "password", placeholder: "Enter password", autoComplete: "new-password" })}
          {field("confirmPassword", { label: "Confirm password", type: "password", placeholder: "Repeat password", autoComplete: "new-password" })}
        </div>
        <button type="submit" className="btn-primary h-12 w-full !text-base">
          {loading ? <ButtonLoader /> : "Sign up"}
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
      </form>
      <SuccessModal showModal={showModal} />
    </AuthLayout>
  );
};

export default SignUpForm;
