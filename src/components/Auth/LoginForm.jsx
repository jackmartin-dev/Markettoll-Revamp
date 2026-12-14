import React, { useContext, useEffect, useState } from "react";
import { LuEye } from "react-icons/lu";
import { LuEyeOff } from "react-icons/lu";
import { FiLock, FiMail } from "react-icons/fi";
import { Link, useNavigate } from "react-router-dom";
import { useFormik } from "formik";
import Cookies from "js-cookie";
import { AuthContext } from "../../context/authContext";
import axios from "axios";
import { BASE_URL } from "../../api/api";
import { toast } from "react-toastify";
import SocialLogin from "./SocialLogin";
import ButtonLoader from "../Global/ButtonLoader";
import { getFcmToken } from "../../firebase/getFcmToken";
import AuthLayout from "./AuthLayout";

const validate = (values) => {
  const errors = {};

  if (!values.email) {
    errors.email = "Required";
  } else if (!/^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,4}$/i.test(values.email)) {
    errors.email = "Invalid email address";
  }

  if (!values.password) {
    errors.password = "Required";
  } else if (values.password.lenght < 8) {
    errors.password = "Password must be 8 characters";
  }

  return errors;
};

const LoginForm = () => {
  const [showPassword, setShowPassword] = useState(false);
  const { fetchUserProfile } = useContext(AuthContext);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();
  const [fcmToken, setFcmToken] = useState("");

  const getFcm = async () => {
    try {
      const fcmTokenResponse = await getFcmToken();
      setFcmToken(fcmTokenResponse);
    } catch (err) {
      console.log("🚀 ~ getFcm ~ err:", err);
    }
  };
  useEffect(() => {
    getFcm();
  }, []);

  console.log("fcmToken in state >>>", fcmToken);

  const sendFcmToken = async (fcmToken, jwtToken) => {
    if (!fcmToken) {
      console.warn("No FCM token available. Skipping sending to backend.");
      return;
    }
    try {
      const res = await axios.post(
        `${BASE_URL}/users/push-notification-token`,
        {
          platform: "web",
          token: fcmToken, // <-- ye Firebase ka token hai
        },
        {
          headers: {
            Authorization: `Bearer ${jwtToken}`, // <-- ye JWT hai
          },
        }
      );
      console.log("FCM token sent successfully:", res?.data);
      localStorage.setItem("fcmToken", fcmToken);
    } catch (err) {
      console.error("Error sending FCM token to backend:", err);
    }
  };

  const formik = useFormik({
    initialValues: {
      email: "",
      password: "",
    },
    validate,
    onSubmit: async (values, { resetForm }) => {
      // const fcmToken = await requestPermissionAndGetToken();
      // if (fcmToken) {
      setLoading(true);
      try {
        const response = await axios.post(
          `${BASE_URL}/users/email-password-login`,
          values,
          {
            headers: {
              "Content-Type": "application/json",
            },
          }
        );
        // console.log("login response >>>>", response);
        if (response.data.success) {
          const jwtToken = response.data.data.token; // <-- JWT from backend
          if (fcmToken) {
            await sendFcmToken(fcmToken, jwtToken); // <-- FCM token + JWT
          } else {
            console.warn("FCM token not available. Skipping send to backend.");
          }
          Cookies.set("user", JSON.stringify(response?.data?.data));
          localStorage.setItem("user", JSON.stringify(response?.data?.data));
          resetForm();

          if (response?.data?.data?.role == "client") {
            fetchUserProfile();
            navigate("/");
          } else {
            fetchUserProfile();
            navigate("/affiliate");
          }
          return response.data;
        } else {
          console.error("Login failed:", response.data.message);
          throw new Error(response.data.message);
        }
      } catch (error) {
        toast.error(error.response.data.message);
        setError(error.response.data.message);
        throw new Error(error.message);
      } finally {
        setLoading(false);
      }
      // } else {
      //   toast.error("Something went wrong.");
      // }
    },
  });
  const inputClass = "field !rounded-full !pl-12";
  const inputIcon =
    "pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-lg text-muted";

  return (
    <AuthLayout title="Welcome back" text="Log in to your Markettoll account.">
      <form onSubmit={formik.handleSubmit} className="flex flex-col gap-4">
        {error !== "" && (
          <p
            role="alert"
            className="rounded-full bg-red-50 px-5 py-3 text-sm font-medium text-sale"
          >
            {error}
          </p>
        )}

        <div>
          <label htmlFor="email" className="mb-1.5 block text-sm font-bold">
            Email
          </label>
          <div className="relative">
            <FiMail className={inputIcon} />
            <input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              value={formik.values.email}
              placeholder="johnsmith@gmail.com"
              className={inputClass}
            />
          </div>
          {formik.errors.email ? (
            <p className="mt-1 text-xs text-sale">{formik.errors.email}</p>
          ) : null}
        </div>

        <div>
          <label htmlFor="password" className="mb-1.5 block text-sm font-bold">
            Password
          </label>
          <div className="relative">
            <FiLock className={inputIcon} />
            <input
              type={showPassword ? "text" : "password"}
              id="password"
              name="password"
              autoComplete="current-password"
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              value={formik.values.password}
              placeholder="Enter password"
              className={`${inputClass} !pr-12`}
            />
            <button
              type="button"
              aria-label={showPassword ? "Hide password" : "Show password"}
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-1/2 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-full text-muted hover:bg-canvas"
            >
              {!showPassword ? <LuEye /> : <LuEyeOff />}
            </button>
          </div>
          {formik.errors.password ? (
            <p className="mt-1 text-xs text-sale">{formik.errors.password}</p>
          ) : null}
        </div>

        <Link
          to="/forgot-password"
          className="self-end text-sm font-bold text-brand-deep hover:underline"
        >
          Forgot password?
        </Link>

        <button type="submit" className="btn-primary h-12 w-full !text-base">
          {loading ? <ButtonLoader /> : "Log in"}
        </button>

        <div className="flex items-center gap-3 text-xs text-muted">
          <span className="h-px flex-1 bg-line" />
          or continue with
          <span className="h-px flex-1 bg-line" />
        </div>
        <SocialLogin />

        <p className="text-center text-sm">
          Don’t have an account?{" "}
          <Link to="/sign-up" className="font-bold text-brand-deep hover:underline">
            Create one
          </Link>
        </p>
        <a
          href="https://form.jotform.com/officeugeai/markettoll-concept-challenge-2026"
          target="_blank"
          rel="noreferrer"
          className="text-center text-sm font-bold text-brand-deep hover:underline"
        >
          Markettoll Vision
        </a>
      </form>
    </AuthLayout>
  );
};

export default LoginForm;
