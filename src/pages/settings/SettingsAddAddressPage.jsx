import { Field, Panel, SuccessDialog } from "../../components/Settings/ui";
import React, { useContext, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { BASE_URL } from "../../api/api";
import { AuthContext } from "../../context/authContext";
import { toast } from "react-toastify";
import { CitySelect, StateSelect } from "../../components/ui/LocationSelect";

const SettingsAddAddressPage = () => {
  const [streetAddress, setStreetAddress] = useState("");
  const [apartment, setApartment] = useState("");
  const [selectedState, setSelectedState] = useState("");
  const [selectedCity, setSelectedCity] = useState("");
  const [zipCode, setZipCode] = useState("");
  const [stateid, setstateid] = useState(0);
  const navigate = useNavigate();
  const { user, fetchUserProfile } = useContext(AuthContext);
  const [addressAdded, setAddressAdded] = useState(false);
  const [loading, setLoading] = useState(false);

  const [stateFullName, setStateFullName] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!streetAddress || !stateFullName || !selectedCity || !zipCode) {
      toast.error("Please fill the required fields");
      return;
    }
    if (zipCode.length > 5 || zipCode.length < 5) {
      toast.error("Zip Code must be 5 digits.");
      return;
    }
    setLoading(true);
    try {
      const res = await axios.post(
        `${BASE_URL}/users/delivery-address`,
        {
          streetAddress,
          apartment_suite: apartment,
          country: "United States",
          state: stateFullName,
          city: selectedCity,
          zipCode,
        },
        {
          headers: {
            Authorization: `Bearer ${user?.token}`,
          },
        }
      );
      // console.log("address added >>>", res);
      if (res?.status == 201) {
        setAddressAdded(!addressAdded);
        fetchUserProfile();
        // navigate("/settings/addresses");
      }
    } catch (error) {
      // console.log("add delivery address err >>>", error?.response?.data);
      toast.error(error?.response?.data?.message);
    } finally {
      setLoading(false);
    }
  };

  const handleCloseModalAndNaivigate = () => {
    setAddressAdded(!addressAdded);
    navigate("/settings/addresses");
  };

  return (
    <Panel>
      <form onSubmit={handleSubmit} className="space-y-4">
        <Field label="Street address" placeholder="123 Main Street" autoComplete="address-line1" value={streetAddress} onChange={(e) => setStreetAddress(e.target.value)} />
        <Field label="Apartment or suite (optional)" placeholder="Apt 4B" autoComplete="address-line2" value={apartment} onChange={(e) => setApartment(e.target.value)} />
        <Field label="Country" disabled value="United States" />
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="text-sm font-bold">
            State
            <div className="mt-1.5 font-normal">
              <StateSelect
                countryid={233}
                onChange={(e) => {
                  setstateid(e.id);
                  setStateFullName(e.name);
                  setSelectedState(e.name);
                }}
                placeHolder="Select state"
              />
            </div>
          </div>
          <div className="text-sm font-bold">
            City
            <div className="mt-1.5 font-normal">
              <CitySelect countryid={233} stateid={stateid} onChange={(e) => setSelectedCity(e.name)} placeHolder="Select city" />
            </div>
          </div>
        </div>
        <Field label="Zip code" placeholder="77002" inputMode="numeric" autoComplete="postal-code" value={zipCode} onChange={(e) => setZipCode(e.target.value)} />
        <button type="submit" disabled={loading} className="btn-primary w-full !py-3">
          {loading ? "Adding..." : "Add address"}
        </button>
      </form>
      <SuccessDialog open={addressAdded} onClose={handleCloseModalAndNaivigate} title="Address added" text="Your delivery address is saved." />
    </Panel>
  );
};

export default SettingsAddAddressPage;
