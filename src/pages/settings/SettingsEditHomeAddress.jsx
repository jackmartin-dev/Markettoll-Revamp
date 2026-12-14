import { Field, Panel, SuccessDialog } from "../../components/Settings/ui";
import React, { useContext, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { BASE_URL } from "../../api/api";
import { AuthContext } from "../../context/authContext";
import { CitySelect, StateSelect } from "../../components/ui/LocationSelect";
import "react-country-state-city/dist/react-country-state-city.css";

const SettingsEditHomeAddress = () => {
  const [selectedCity, setSelectedCity] = useState("");
  const navigate = useNavigate();
  const [addressAdded, setAddressAdded] = useState(false);
  const { user, fetchUserProfile } = useContext(AuthContext);
  const [loading, setLoading] = useState(false);

  const [stateFullName, setStateFullName] = useState("");

  const [stateid, setstateid] = useState(0);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await axios.put(
        `${BASE_URL}/users/address`,
        {
          country: "United States",
          streetAddress: "",
          apartment_suite: "",
          state: stateFullName,
          city: selectedCity,
          zipCode: "",
        },
        {
          headers: {
            Authorization: `Bearer ${user?.token}`,
          },
        }
      );
      console.log("Update address res >>>>", res);
      setAddressAdded(true);
      if (res.status == 200) {
        fetchUserProfile();
        navigate("/settings/addresses");
      }
    } catch (error) {
      console.log("Update address error >>>>", error);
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
        <button type="submit" disabled={loading} className="btn-primary w-full !py-3">
          {loading ? "Saving..." : "Save"}
        </button>
      </form>
      <SuccessDialog open={addressAdded} onClose={handleCloseModalAndNaivigate} title="Location changed" text="Your location is updated." />
    </Panel>
  );
};

export default SettingsEditHomeAddress;
