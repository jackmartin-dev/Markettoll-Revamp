import React, { useContext } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { MdSupportAgent } from "react-icons/md";
import { AuthContext } from "../../context/authContext";
import { toast } from "react-toastify";

const AdminChatFloatingButton = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useContext(AuthContext);

  // Hidden on chat/auth pages to avoid redundancy
  const hideOnRoutes = [
    "/admin-chat",
    "/settings/support-request/live-chat",
    "/login",
    "/sign-up",
    "/forgot-password",
    "/verify-otp",
  ];

  // Hide if not logged in or on hidden routes
  if (!user?.token || hideOnRoutes.includes(location.pathname)) {
    return null;
  }

  // Just the icon where a submit button sits near the corner.
  const compact = /^\/(add-(product|service|job)|(product|service|job)-review)$/.test(location.pathname);

  const handleClick = () => {
    navigate("/admin-chat");
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-label="Chat with Admin"
      className={`glass group fixed z-30 flex items-center gap-2.5 rounded-full p-1.5 text-ink shadow-float transition hover:-translate-y-0.5 ${
        compact ? "bottom-3 right-2" : "bottom-6 right-6 sm:pr-5"
      }`}
    >
      <span className="relative grid h-11 w-11 place-items-center rounded-full bg-gradient-to-br from-brand to-brand-deep text-2xl text-white">
        <MdSupportAgent />
        <span className="absolute -right-0.5 -top-0.5 h-3 w-3 rounded-full border-2 border-white bg-emerald-500" />
      </span>
      <span className={`hidden select-none whitespace-nowrap text-sm font-bold ${compact ? "" : "sm:block"}`}>
        Chat with Admin
      </span>
    </button>
  );
};

export default AdminChatFloatingButton;
