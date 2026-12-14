import { useEffect, useState } from "react";
import { GetCity, GetCountries, GetState } from "react-country-state-city";
import Select from "./Select";

/**
 * Country, state and city pickers on the app's own dropdown. Same props and
 * onChange payload as the ones in react-country-state-city.
 */
const Location = ({ load, deps, ready, onChange, placeHolder, disabled, name, defaultName }) => {
  const [list, setList] = useState([]);
  const [value, setValue] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let stale = false;
    setValue("");
    setList([]);
    if (!ready) return;
    setLoading(true);
    load()
      .then((result) => {
        if (stale) return;
        setList(result);
        // Restores a choice made earlier, e.g. after coming back to edit a form.
        const saved = defaultName && result.find((item) => item.name === defaultName);
        if (saved) {
          setValue(String(saved.id));
          onChange?.(saved);
        }
      })
      .catch((error) => console.error("Could not load locations", error))
      .finally(() => !stale && setLoading(false));
    return () => {
      stale = true;
    };
  }, deps);

  return (
    <Select
      name={name}
      aria-label={placeHolder}
      placeholder={placeHolder}
      disabled={disabled || !ready}
      loading={loading}
      options={list.map((entry) => ({ value: String(entry.id), label: entry.name }))}
      value={value}
      onChange={(event) => {
        setValue(event.target.value);
        const entry = list.find((item) => String(item.id) === event.target.value);
        if (entry) onChange?.(entry);
      }}
    />
  );
};

export const CountrySelect = (props) => <Location {...props} load={() => GetCountries()} deps={[]} ready />;

export const StateSelect = ({ countryid, ...props }) => (
  <Location {...props} load={() => GetState(countryid)} deps={[countryid]} ready={Boolean(countryid)} />
);

export const CitySelect = ({ countryid, stateid, ...props }) => (
  <Location {...props} load={() => GetCity(countryid, stateid)} deps={[countryid, stateid]} ready={Boolean(countryid && stateid)} />
);
