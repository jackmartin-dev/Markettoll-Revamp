import axios from "axios";
import React, { useContext, useState } from "react";
import { MdOutlineKeyboardArrowRight } from "react-icons/md";
import { BASE_URL, STRIPE_PUBLISHABLE_KEY } from "../../api/api";
import { AuthContext } from "../../context/authContext";
import { toast } from "react-toastify";
import { useLocation, useNavigate } from "react-router-dom";
import AddBankAccountForm from "./AddBankAccountForm";
import { useFormik } from "formik";
import ButtonLoader from "../../components/Global/ButtonLoader";
import SettingsAddCard from "./SettingsAddCard";
import SettingsAddBankAccount from "./SettingsAddBankAccount";
import { Elements } from "@stripe/react-stripe-js";
import { loadStripe } from "@stripe/stripe-js";

const stripePromise = loadStripe(
  STRIPE_PUBLISHABLE_KEY
);

const validate = (values) => {
  const errors = {};
  if (!values.accountNumber) {
    errors.accountNumber = "Required";
  } else if (
    values.accountNumber.length > 12 ||
    values.accountNumber.length < 12
  ) {
    errors.accountNumber = "Account number must be 12 digits";
  }

  if (!values.routingNumber) {
    errors.routingNumber = "Required";
  } else if (
    values.routingNumber.length > 9 ||
    values.routingNumber.length < 9
  ) {
    errors.routingNumber = "Routing number must be 9 digits";
  }

  if (!values.day) {
    errors.day = "Required";
  } else if (values.day.length < 2 || values.day.length > 2) {
    errors.day = "Day must be 2 digits";
  }

  if (!values.month) {
    errors.month = "Required";
  } else if (values.month.length > 2 || values.month.length < 2) {
    errors.month = "Month must be 2 digits";
  }

  if (!values.year) {
    errors.year = "Required";
  } else if (values.year.length < 4 || values.year.length > 4) {
    errors.year = "Year must be 4 digits";
  }

  if (!values.ssn) {
    errors.ssn = "Required";
  } else if (values.ssn.length < 9 || values.ssn.length > 9) {
    errors.ssn = "SSN must be 9 digits";
  }

  return errors;
};

const SettingsPayementPage = () => {
  const { user, fetchUserProfile, userProfile } = useContext(AuthContext);
  const [openForm, setOpenForm] = useState(false);
  const [isCardAdded, setIsCardAdded] = useState(false);
  const [isBankAccountAdded, setIsBankAccountAdded] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const handleOpenForm = () => {
    setOpenForm(!openForm);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    handleOpenForm();
    setIsCardAdded(true);
  };

  const [loading, setLoading] = useState(false);

  const formik = useFormik({
    initialValues: {
      accountNumber: "",
      routingNumber: "",
      day: "",
      month: "",
      year: "",
      ssn: "",
    },
    validate,
    onSubmit: async (values) => {
      setLoading(true);
      try {
        const res = await axios.post(
          `${BASE_URL}/stripe/connected-account`,
          {
            bankDetails: {
              accountNumber: values.accountNumber,
              routingNumber: values.routingNumber,
            },
            dateOfBirth: {
              day: values.day,
              month: values.month,
              year: values.year,
            },
            idNumber: values.ssn,
          },
          {
            headers: {
              Authorization: `Bearer ${user?.token}`,
            },
          }
        );
        // console.log("bank account added >>>>", res);
        if (res.status == 201) {
          toast.success("Bank account added succesfully");
          setIsBankAccountAdded(false);
          fetchUserProfile();
          // navigate(-1);
          if (location?.state) {
            navigate(location?.state?.from);
          } else {
            navigate("/");
          }
        }
      } catch (error) {
        // console.log("error while adding bank account >>>>>>", error);
        toast.error(error.response.data.message);
      } finally {
        setLoading(false);
      }
    },
  });

  return (
    <Elements stripe={stripePromise}>
      <div className="space-y-4">
        <SettingsAddCard />
        <SettingsAddBankAccount />
      </div>
    </Elements>
  );
};

export default SettingsPayementPage;
