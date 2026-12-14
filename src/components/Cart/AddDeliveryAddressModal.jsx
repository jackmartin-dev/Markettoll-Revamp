import { useContext, useState } from "react";
import { AuthContext } from "../../context/authContext";
import axios from "axios";
import { BASE_URL } from "../../api/api";
import { toast } from "react-toastify";
import { Formik, Field, Form, ErrorMessage } from "formik";
import * as Yup from "yup";
import { CitySelect, StateSelect } from "../ui/LocationSelect";
import Modal from "../ui/Modal";
import ButtonLoader from "../Global/ButtonLoader";

const validationSchema = Yup.object({
  streetAddress: Yup.string()
    .min(5, "Street address must be at least 5 characters")
    .required("Street address is required"),
  apartment: Yup.string().optional(),
  zipCode: Yup.string()
    .matches(/^\d{5}(-\d{4})?$/, "Zip code is not valid")
    .required("Zip code is required"),
  selectedState: Yup.string().required("State is required"),
  selectedCity: Yup.string().required("City is required"),
});

const AddDeliveryAddressModal = ({ state, onclick }) => {
  const { user, fetchUserProfile } = useContext(AuthContext);
  const [loading, setLoading] = useState(false);
  const [fullStateName, setFullStateName] = useState("");
  const [stateid, setstateid] = useState(0);

  const handleAddDeliveryAddress = async (values) => {
    setLoading(true);
    try {
      const res = await axios.post(
        `${BASE_URL}/users/delivery-address`,
        {
          streetAddress: values.streetAddress,
          apartment_suite: values.apartment,
          country: "United States",
          state: fullStateName,
          city: values.selectedCity,
          zipCode: values.zipCode,
        },
        {
          headers: {
            Authorization: `Bearer ${user?.token}`,
            "Content-Type": "application/json",
          },
        }
      );

      console.log("add delivery address res >>>>", res?.data);
      fetchUserProfile();

      if (res?.status === 201) {
        onclick();
      }
    } catch (error) {
      console.log("add delivery address err >>>>", error);
      toast.error(error?.response?.data?.message);
      onclick();
    } finally {
      setLoading(false);
    }
  };

  const text = (name, label, placeholder, props) => (
    <label className="block text-sm font-bold">
      {label}
      <Field name={name} placeholder={placeholder} className="field mt-1.5 font-normal" {...props} />
      <ErrorMessage name={name} component="span" className="mt-1 block text-xs font-medium text-sale" />
    </label>
  );

  return (
    <Modal
      open={Boolean(state)}
      onClose={onclick}
      title="Add a delivery address"
      description="We deliver within the United States."
      className="max-w-lg"
    >
      <Formik
        initialValues={{ streetAddress: "", apartment: "", zipCode: "", selectedState: "", selectedCity: "" }}
        validationSchema={validationSchema}
        onSubmit={handleAddDeliveryAddress}
      >
        {({ setFieldValue, values }) => (
          <Form className="space-y-4">
            {text("streetAddress", "Street address", "123 Main Street", { autoComplete: "address-line1" })}
            {text("apartment", "Apartment or suite (optional)", "Apt 4B", { autoComplete: "address-line2" })}
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="text-sm font-bold">
                State
                <div className="mt-1.5 font-normal">
                  <StateSelect
                    countryid={233}
                    onChange={(e) => {
                      setstateid(e.id);
                      setFullStateName(e.name);
                      setFieldValue("selectedState", e.name);
                      setFieldValue("selectedCity", "");
                    }}
                    placeHolder="Select state"
                  />
                </div>
                <ErrorMessage name="selectedState" component="span" className="mt-1 block text-xs font-medium text-sale" />
              </div>
              <div className="text-sm font-bold">
                City
                <div className="mt-1.5 font-normal">
                  <CitySelect
                    countryid={233}
                    stateid={stateid}
                    disabled={!values.selectedState}
                    onChange={(e) => setFieldValue("selectedCity", e.name)}
                    placeHolder="Select city"
                  />
                </div>
                <ErrorMessage name="selectedCity" component="span" className="mt-1 block text-xs font-medium text-sale" />
              </div>
            </div>
            {text("zipCode", "Zip code", "77002", { inputMode: "numeric", autoComplete: "postal-code" })}
            <button type="submit" disabled={loading} className="btn-primary w-full !py-3">
              {loading ? <ButtonLoader /> : "Save address"}
            </button>
          </Form>
        )}
      </Formik>
    </Modal>
  );
};

export default AddDeliveryAddressModal;
