import { Panel, PasswordField, SuccessDialog } from "../../components/Settings/ui";
import React, { useContext, useState } from "react";
import { useFormik } from "formik";
import axios from "axios";
import { BASE_URL } from "../../api/api";
import { AuthContext } from "../../context/authContext";
import { toast } from "react-toastify";

const validate = (values) => {
  const errors = {};

  if (!values.currentPassword) {
    errors.currentPassword = "Required";
  }

  // if (!values.newPassword) {
  //   errors.newPassword = "Required";
  // } else if (values.newPassword < 8) {
  //   errors.newPassword = "Password must be 8 characters";
  // } else if (!/(?=.*[a-z])(?=.*[A-Z])/.test(values.newPassword)) {
  //   errors.newPassword =
  //     "Password must contain at least one uppercase letter and one lowercase letter";
  // }

  if (!values.newPassword) {
    errors.newPassword = "Required";
  } else if (values.newPassword.length < 8) {
    errors.newPassword = "Password must be at least 8 characters";
  } else if (!/(?=.*[a-z])/.test(values.newPassword)) {
    errors.newPassword = "Password must contain at least one lowercase letter";
  } else if (!/(?=.*[A-Z])/.test(values.newPassword)) {
    errors.newPassword = "Password must contain at least one uppercase letter";
  } else if (!/(?=.*[0-9])/.test(values.newPassword)) {
    errors.password = "Password must contain at least one number";
  } else if (!/(?=.*[!@#$%^&*(),.?":{}|<>])/.test(values.newPassword)) {
    errors.newPassword = "Password must contain at least one special character";
  }

  if (!values.confirmNewPassword) {
    errors.confirmNewPassword = "Required";
  } else if (values.confirmNewPassword !== values.newPassword) {
    errors.confirmNewPassword = "Passwords do not match";
  }

  return errors;
};

const SettingsChangePasswordPage = () => {
  const [showCurrentPass, setShowCurrentPass] = useState(false);
  const [showNewPass, setShowNewPass] = useState(false);
  const [showConfirmPass, setShowConfirmPass] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const { user } = useContext(AuthContext);
  const [loading, setLoading] = useState(false);

  const handleToggleModal = () => {
    setShowModal(!showModal);
  };

  const formik = useFormik({
    initialValues: {
      currentPassword: "",
      newPassword: "",
      confirmNewPassword: "",
    },
    validate,
    onSubmit: async (values, { resetForm }) => {
      console.log("values ", JSON.stringify(values, null, 2));
      setLoading(true);
      try {
        const res = await axios.put(
          `${BASE_URL}/users/password`,
          {
            currentPassword: values.currentPassword,
            newPassword: values?.newPassword,
          },
          {
            headers: {
              Authorization: `Bearer ${user?.token}`,
            },
          }
        );
        console.log("change password res >>>", res);
        if (res?.status == 200) {
          resetForm();
          handleToggleModal();
        }
      } catch (error) {
        console.log("change password error >>>", error?.response?.data);
        toast.error(error?.response?.data?.message);
      } finally {
        setLoading(false);
      }
    },
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    // handleToggleModal();
  };

  const field = (name, label) => (
    <PasswordField
      label={label}
      id={name}
      name={name}
      placeholder={label}
      autoComplete={name === "currentPassword" ? "current-password" : "new-password"}
      onChange={formik.handleChange}
      onBlur={formik.handleBlur}
      value={formik.values[name]}
      error={formik.errors[name]}
    />
  );

  return (
    <Panel title="Set a new password" text="You will use it the next time you log in.">
      <form onSubmit={formik.handleSubmit} className="space-y-4">
        {field("currentPassword", "Current password")}
        {field("newPassword", "New password")}
        {field("confirmNewPassword", "Confirm password")}
        <button type="submit" disabled={loading} className="btn-primary w-full !py-3">
          {loading ? "Saving..." : "Save password"}
        </button>
      </form>
      <SuccessDialog open={showModal} onClose={handleToggleModal} title="Password changed" text="Your new password is active." />
    </Panel>
  );
};

export default SettingsChangePasswordPage;
