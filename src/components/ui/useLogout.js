import { useContext } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import Cookies from "js-cookie";
import { AuthContext } from "../../context/authContext";
import { BASE_URL } from "../../api/api";
import { confirmAction } from "./confirm";

/** Confirms, drops the push token and clears the session. */
export const useLogout = () => {
  const { user, fetchUserProfile } = useContext(AuthContext);
  const navigate = useNavigate();

  return async () => {
    const sure = await confirmAction({
      title: "Log out?",
      message: "You will need to sign in again to buy, sell or chat.",
      confirmLabel: "Log out",
    });
    if (!sure) return false;

    const fcmToken = localStorage.getItem("fcmToken");
    axios
      .delete(`${BASE_URL}/users/push-notification-token?platform=web&token=${fcmToken}`, {
        headers: { Authorization: `Bearer ${user?.token}` },
      })
      .then(() => localStorage.removeItem("fcmToken"))
      .catch(() => {});
    Cookies.remove("market-signup");
    Cookies.remove("user");
    localStorage.removeItem("user");
    localStorage.removeItem("market-signup");
    fetchUserProfile();
    navigate("/login");
    return true;
  };
};
