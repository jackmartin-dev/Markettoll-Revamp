import { FiAlertTriangle } from "react-icons/fi";
import { Panel, PasswordField, SuccessDialog } from "../../components/Settings/ui";
import React, { useContext, useState } from "react";
import { useNavigate } from "react-router-dom";
import { AuthContext } from "../../context/authContext";
import { toast } from "react-toastify";
import axios from "axios";
import { BASE_URL } from "../../api/api";
import Cookies from "js-cookie";
import ButtonLoader from "../../components/Global/ButtonLoader";
import { confirmAction } from "../../components/ui/confirm";

const SettingsDeleteAccountPage = () => {
  const [showPass, setShowPass] = useState(false);
  const [isDeleted, setIsDeleted] = useState(false);
  const navigate = useNavigate();
  const { userProfile, user, fetchUserProfile } = useContext(AuthContext);
  const [currentPass, setCurrentPass] = useState("");
  //  `${BASE_URL}/stripe/unsubscribe-paid-plan-stripe`,
  const [loading, setLoading] = useState(false);

  const handleDeleteAccount = async () => {
    if (!(await confirmAction({ title: "Delete your account?", message: "All your information will be removed. This cannot be undone.", confirmLabel: "Delete account" }))) return;
    setLoading(true);
    try {
      const unsubscribeResponse = await axios.post(
        `${BASE_URL}/stripe/unsubscribe-paid-plan-stripe`,
        {},
        {
          headers: {
            Authorization: `Bearer ${user?.token}`,
          },
        }
      );

      if (unsubscribeResponse?.data?.success) {
        const res = await axios.post(
          `${BASE_URL}/users/delete`,
          {
            password: currentPass,
          },
          {
            headers: {
              Authorization: `Bearer ${user?.token}`,
            },
          }
        );
        console.log("delete account res >>>", res);
        if (res?.status == 200) {
          navigate("/login");
          Cookies.remove("market-signup");
          Cookies.remove("user");
          localStorage.removeItem("user");
          localStorage.removeItem("market-signup");
          fetchUserProfile();
        }
      } else {
        toast.error("Something went wrong while deleting your account.");
      }
    } catch (error) {
      console.log("error deleting account >>>", error?.response?.data);
      toast.error(error?.response?.data?.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Panel title="Delete your account" text="This removes all of your information and cannot be undone.">
      <p className="mb-4 flex gap-3 rounded-2xl bg-red-50 p-4 text-sm text-sale">
        <FiAlertTriangle className="mt-0.5 shrink-0 text-lg" />
        You can&apos;t delete your account until all pending orders are fulfilled and any remaining balance is withdrawn.
      </p>
      <PasswordField
        label="Current password"
        placeholder="Current password"
        autoComplete="current-password"
        value={currentPass}
        onChange={(e) => setCurrentPass(e.target.value)}
      />
      <button type="button" disabled={!currentPass} onClick={handleDeleteAccount} className="btn-danger mt-4 w-full !py-3">
        {loading ? <ButtonLoader /> : "Delete account"}
      </button>
      <SuccessDialog open={isDeleted} onClose={handleDeleteAccount} title="Account deleted" text="Your account has been deleted." />
    </Panel>
  );
};

export default SettingsDeleteAccountPage;
