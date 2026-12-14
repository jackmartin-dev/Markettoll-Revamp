import React, { useContext, useEffect } from "react";
import { AuthContext } from "../../context/authContext";
import axios from "axios";
import { BASE_URL } from "../../api/api";
import { useNavigate } from "react-router-dom";
import Cookies from "js-cookie";
import AuthLayout from "../Auth/AuthLayout";
import { FiCheck } from "react-icons/fi";
const IdentityVerifiedPage = () => {
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();
  console.log(user);
  const verifyIdentity = async () => {
    try {
      const res = await axios.put(
        `${BASE_URL}/users/identity-verified`,
        {},
        {
          headers: {
            Authorization: `Bearer ${user?.token}`,
          },
        }
      );
      // Handle response here
      Cookies.set("user", JSON.stringify(user));
      localStorage.setItem("user", JSON.stringify(user));
      console.log("Identity Verified:", user, res.data);
      if (res?.data?.success && user?.role == "client") {
        setTimeout(() => {
          navigate("/subscriptions");
        }, 1000);
      } else {
        setTimeout(() => {
          navigate("/affiliate");
        }, 1000);
      }
    } catch (error) {
      console.error("Error verifying identity:", error);
      // Optionally handle errors (e.g., show an alert to the user)
    }
  };

  useEffect(() => {
    verifyIdentity();
  }, []);
  return (
    <AuthLayout title="Account verified" text="Your account has been verified successfully.">
      <span className="grid h-20 w-20 place-items-center rounded-full bg-emerald-50 text-4xl text-emerald-600">
        <FiCheck />
      </span>
    </AuthLayout>
  );
};

export default IdentityVerifiedPage;
