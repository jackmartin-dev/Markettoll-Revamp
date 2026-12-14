import { FiHome } from "react-icons/fi";
import { ActionRow, Field, Panel } from "../../components/Settings/ui";
import { useFormik } from "formik";
import React, { useContext, useState } from "react";
import { AuthContext } from "../../context/authContext";
import { toast } from "react-toastify";
import axios from "axios";
import { BASE_URL } from "../../api/api";
import ButtonLoader from "../../components/Global/ButtonLoader";
import { useNavigate } from "react-router-dom";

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

const SettingsAddBankAccount = () => {
  const [loading, setLoading] = useState(false);
  const [state, setState] = useState(false);
  const { userProfile, fetchUserProfile, user } = useContext(AuthContext);
  const navigate = useNavigate();

  const formik = useFormik({
    initialValues: {
      accountHolderName: "",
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
              accountHolderName: values.accountHolderName,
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
          setState(false);
          fetchUserProfile();
          if (location?.state) {
            navigate(location?.state?.from);
          } else {
            navigate(-1);
          }
        }
      } catch (error) {
        // console.log("error while adding bank account >>>>>>", error);
        if (error) {
          toast.error(error?.response?.data?.message || "Something went wrong");
        }
      } finally {
        setLoading(false);
      }
    },
  });

  const input = (name, label, props) => (
    <Field
      label={label}
      id={name}
      value={formik.values[name]}
      onChange={formik.handleChange}
      error={formik.errors[name]}
      {...props}
    />
  );
  const account = userProfile?.stripeConnectedAccount?.external_account;

  return (
    <div>
      {state ? (
        <Panel title="Add a bank account" text="Needed before you can sell and get paid.">
          <form onSubmit={formik.handleSubmit} className="space-y-4">
            {input("accountHolderName", "Account holder name", { maxLength: 12, placeholder: "John Smith" })}
            <div className="grid gap-4 sm:grid-cols-2">
              {input("accountNumber", "Account number", { maxLength: 12, inputMode: "numeric", placeholder: "Account number" })}
              {input("routingNumber", "Routing number", { maxLength: 9, inputMode: "numeric", placeholder: "Routing number" })}
            </div>
            <fieldset>
              <legend className="mb-1.5 text-sm font-bold">Date of birth</legend>
              <div className="grid grid-cols-3 gap-3">
                {input("day", <span className="sr-only">Day</span>, { maxLength: 2, inputMode: "numeric", placeholder: "Day" })}
                {input("month", <span className="sr-only">Month</span>, { maxLength: 2, inputMode: "numeric", placeholder: "Month" })}
                {input("year", <span className="sr-only">Year</span>, { maxLength: 4, inputMode: "numeric", placeholder: "Year" })}
              </div>
            </fieldset>
            {input("ssn", "Social security number (SSN)", { maxLength: 9, inputMode: "numeric", placeholder: "SSN" })}
            <button type="submit" disabled={loading} className="btn-primary w-full !py-3">
              {loading ? <ButtonLoader /> : "Add bank account"}
            </button>
          </form>
        </Panel>
      ) : (
        <ActionRow
          Icon={FiHome}
          title={account?.id ? `**** **** **** ${account?.last4}` : "Add a bank account"}
          text={account?.id ? "Payouts go here" : "Needed before you can sell and get paid"}
          onClick={() => setState(!state)}
          disabled={Boolean(userProfile?.stripeConnectedAccount?.id)}
        />
      )}
    </div>
  );
};

export default SettingsAddBankAccount;
