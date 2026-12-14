import React, { useContext, useEffect, useState } from "react";
import { FaCheck } from "react-icons/fa6";
import axios from "axios";
import { BASE_URL } from "../../api/api";
import { AuthContext } from "../../context/authContext";
import { toast } from "react-toastify";
import FilterAddress from "./Address";
import DistanceSlider from "./MilesSlider";
import ButtonLoader from "../Global/ButtonLoader";
import Drawer from "../ui/Drawer";

const FilterProductModal = ({
  FilterModal,
  onclick,
  setCity,
  setState,
  setMile,
  setLat,
  setCurrentAddress,
  setApplyFilter,
  applyFilter,
}) => {
  const { user, fetchUserProfile, userProfile } = useContext(AuthContext);
  const [loading, setLoading] = useState(false);

  const [linkActive, setLinkActive] = useState(true);
  const [searchByCity, setSearchByCity] = useState(false);
  const [searchByMiles, setSearchByMiles] = useState(false);

  const [latitude, setLatitude] = useState(null);
  const [longitude, setLongitude] = useState(null);
  const [error, setError] = useState(null);

  const handleCityCheckbox = (checked) => {
    setSearchByCity(checked);
    if (checked) {
      setSearchByMiles(false);
      setLinkActive(false);
    }
  };

  const handleMilesCheckbox = (checked) => {
    setSearchByMiles(checked);
    if (checked) {
      setSearchByCity(false);
      setLinkActive(false);
    }
  };

  return (
    <Drawer
      open={FilterModal}
      onClose={onclick}
      title="Filters"
      description="Showing the United States unless you narrow it down."
      footer={
        <div className="grid grid-cols-[1fr_2fr] gap-3">
          <button
            type="button"
            onClick={() => {
              setLat({});
              setCity("");
              setState("");
              setMile();
              setApplyFilter(!applyFilter);
              onclick();
            }}
            className="btn-secondary !py-3"
          >
            Clear all
          </button>
          <button
            type="button"
            onClick={() => {
              setApplyFilter(!applyFilter);
              onclick();
            }}
            className="btn-primary !py-3"
          >
            {loading ? <ButtonLoader /> : "Apply filters"}
          </button>
        </div>
      }
    >
      <div className="flex flex-col gap-5">
        <div className="flex items-center justify-between rounded-2xl border border-line p-4">
          <span>
            <span className="block text-sm font-bold">Use my current location</span>
            <span className="block text-xs text-muted">Turn off a search option below to use this</span>
          </span>
          <button
            type="button"
            role="switch"
            aria-checked={linkActive}
            aria-label="Use my current location"
                    onClick={async () => {
                      // Only allow toggle if no checkboxes are selected
                      if (!searchByCity && !searchByMiles) {
                        setLinkActive(!linkActive);
                        if (navigator.geolocation) {
                          navigator.geolocation.getCurrentPosition(
                            (position) => {
                              setLatitude(position.coords.latitude);
                              setCurrentAddress(false);
                              setLongitude(position.coords.longitude);
                              setLat({
                                lat: position.coords.latitude,
                                lng: position.coords.longitude,
                              });
                            },
                            (error) => {
                              setError(error.message);
                              if (error.code === error.PERMISSION_DENIED) {
                                setCurrentAddress(true);
                                toast.error("Please Reset Location Permission");
                                setLinkActive(true);
                              }
                            }
                          );
                        } else {
                          setError(
                            "Geolocation is not supported by this browser."
                          );
                          setLinkActive(true);
                        }
                      }
                    }}
            disabled={searchByCity || searchByMiles}
            className={`relative inline-flex h-7 w-12 items-center rounded-full transition disabled:cursor-not-allowed disabled:opacity-50 ${
              linkActive ? "bg-brand" : "bg-line"
            }`}
          >
            <span
              className={`inline-block h-5 w-5 rounded-full bg-white shadow transition-transform ${
                linkActive ? "translate-x-6" : "translate-x-1"
              }`}
            />
          </button>
        </div>

        <p className="-mb-2 text-sm font-bold">Or search somewhere else</p>
        <div className="grid gap-3">
          {[
            {
              label: "Search by city and state",
              checked: searchByCity,
              onChange: handleCityCheckbox,
            },
            {
              label: "Search by distance",
              checked: searchByMiles,
              onChange: handleMilesCheckbox,
            },
          ].map((option) => (
            <label
              key={option.label}
              className={`flex cursor-pointer items-center gap-3 rounded-2xl border p-4 text-sm font-bold transition ${
                option.checked ? "border-brand bg-brand-soft" : "border-line"
              }`}
            >
              <input
                type="checkbox"
                checked={option.checked}
                onChange={(e) => option.onChange(e.target.checked)}
                className="h-4 w-4 accent-brand-deep"
              />
              {option.label}
            </label>
          ))}
        </div>

        {searchByCity ? (
          <div className="enter">
            <FilterAddress setCity={setCity} setState={setState} />
          </div>
        ) : searchByMiles ? (
          <div className="enter">
            <DistanceSlider setMile={setMile} />
          </div>
        ) : null}
      </div>
    </Drawer>
  );
};

export default FilterProductModal;
