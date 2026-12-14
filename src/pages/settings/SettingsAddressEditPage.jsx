import { Field, Panel, SuccessDialog } from "../../components/Settings/ui";
import React, { useContext, useEffect, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import axios from "axios";
import { BASE_URL } from "../../api/api";
import { toast } from "react-toastify";
import { AuthContext } from "../../context/authContext";
import { CitySelect, CountrySelect, StateSelect } from "../../components/ui/LocationSelect";
import "react-country-state-city/dist/react-country-state-city.css";

const SettingsAddressEditPage = () => {
  const { id } = useParams();
  const location = useLocation();
  const [streetAddress, setStreetAddress] = useState(
    location?.state?.data?.streetAddress || ""
  );
  const [apartmentSuite, setApartmentSuite] = useState(
    location?.state?.data?.apartment_suite || ""
  );
  const [zipCode, setZipCode] = useState(location?.state?.data?.zipCode || "");
  const [selectedState, setSelectedState] = useState(
    location?.state?.data?.state || ""
  );
  const [selectedCity, setSelectedCity] = useState(
    location?.state?.data?.city || ""
  );
  const navigate = useNavigate();
  const [addressAdded, setAddressAdded] = useState(false);
  const [loading, setLoading] = useState(false);

  const { user, fetchUserProfile } = useContext(AuthContext);

  const [stateFullName, setStateFullName] = useState(
    location?.state?.data?.state || ""
  );

  const [stateid, setstateid] = useState(0);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    if (!streetAddress) {
      toast.error("Add street address");
      return;
    }
    if (!stateFullName) {
      toast.error("Please choose a state");
      return;
    }
    if (!selectedCity) {
      toast.error("Please choose a city");
      return;
    }
    if (!zipCode) {
      toast.error("Please enter your zip code.");
      return;
    }
    if (zipCode.length < 5 || zipCode.length > 5) {
      toast.error("Zip code must contain 5 digits.");
      return;
    }
    if (location?.state?.type == "pickupAddress") {
      try {
        const res = await axios.put(
          `${BASE_URL}/users/pickup-address`,
          {
            streetAddress,
            apartment_suite: apartmentSuite,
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
        // console.log("pickup address added >>>", res);
        if (res?.status == 200) {
          setAddressAdded(!addressAdded);
          fetchUserProfile();
        }
      } catch (error) {
        // console.log(
        //   "error while adding pickup address >>>",
        //   error?.response?.data
        // );
        toast.error(error?.response?.data?.message);
      } finally {
        setLoading(false);
      }
    } else if (location?.state?.type == "deliveryAddress") {
      try {
        const res = await axios.put(
          `${BASE_URL}/users/delivery-address/${id}`,
          {
            streetAddress,
            apartment_suite: apartmentSuite,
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
        // console.log("pickup address added >>>", res);
        if (res?.status == 200) {
          setAddressAdded(!addressAdded);
          fetchUserProfile();
        }
      } catch (error) {
        // console.log(
        //   "error while adding pickup address >>>",
        //   error?.response?.data
        // );
        toast.error(error?.response?.data?.message);
      } finally {
        setLoading(false);
      }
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
        <Field label="Apartment or suite (optional)" placeholder="Apt 4B" autoComplete="address-line2" value={apartmentSuite} onChange={(e) => setApartmentSuite(e.target.value)} />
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
        <Field label="Zip code" placeholder="77002" inputMode="numeric" autoComplete="postal-code" value={zipCode} onChange={(e) => setZipCode(e.target.value)} />
        <button type="submit" disabled={loading} className="btn-primary w-full !py-3">
          {loading ? "Saving..." : "Save"}
        </button>
      </form>
      <SuccessDialog open={addressAdded} onClose={handleCloseModalAndNaivigate} title="Address changed" text="Your address is updated." />
    </Panel>
  );
};

export default SettingsAddressEditPage;
