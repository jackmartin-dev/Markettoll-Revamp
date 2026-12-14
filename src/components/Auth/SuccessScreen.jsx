import React, { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import AuthLayout from "./AuthLayout";
import { FiCheck } from "react-icons/fi";

const UpdatePasswordForm = () => {
  const navigate = useNavigate();

  useEffect(() => {
    const timer = setTimeout(() => {
      navigate("/login");
    }, 1500);

    return () => clearTimeout(timer);
  }, [navigate]);

  return (
    <AuthLayout title="Password updated" text="Your password has been changed. Taking you to sign in…">
      <span className="grid h-20 w-20 place-items-center rounded-full bg-emerald-50 text-4xl text-emerald-600">
        <FiCheck />
      </span>
      <span className="loader-track mt-6" />
    </AuthLayout>
  );
};

export default UpdatePasswordForm;
