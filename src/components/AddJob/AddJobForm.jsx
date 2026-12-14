import { useContext, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { ProductDataReview } from "../../context/addProduct";
import { toast } from "react-toastify";
import { CitySelect, StateSelect } from "../ui/LocationSelect";
import { Chips, Field, ListingForm, CardPreview, Section } from "../ui/ListingForm";
import { formatPhone } from "../ui/listingInput";
import JobCard from "../Global/JobCard";

const AddJobForm = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { setServiceData } = useContext(ProductDataReview);

  const [stateid, setstateid] = useState(0);
  const [jobTitle, setJobTitle] = useState(
    location?.state?.jobData?.jobTitle || ""
  );
  const [description, setDescription] = useState(
    location?.state?.jobData?.description || ""
  );
  const [selectedState, setSelectedState] = useState(
    location?.state?.jobData?.state || ""
  );
  const [fullStateName, setFullStateName] = useState(
    location?.state?.jobData?.state || ""
  );
  const [selectedCity, setSelectedCity] = useState(
    location?.state?.jobData?.city || ""
  );
  const [zipCode, setZipCode] = useState(
    location?.state?.jobData?.zipCode || ""
  );
  const [workplace, setWorkplace] = useState(
    location?.state?.jobData?.workplace || ""
  );
  const [jobCategory, setJobCategory] = useState(
    location?.state?.jobData?.jobCategory || ""
  );
  const [employmentType, setEmploymentType] = useState(
    location?.state?.jobData?.employmentType || ""
  );
  const [shiftType, setShiftType] = useState(
    location?.state?.jobData?.shiftType || ""
  );
  const [pay, setPay] = useState(location?.state?.jobData?.pay || "");
  const [contactOption, setContactOption] = useState(
    location?.state?.jobData?.applicationType || "Application Link"
  );
  const [contactValue, setContactValue] = useState(location?.state?.jobData?.applicationTypeValue || "");

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!jobTitle) {
      toast.error("Please enter job title");
      return;
    } else if (jobTitle.length < 4) {
      toast.error("Job title must be at least 4 characters long.");
      return;
    }

    if (!description) {
      toast.error("Please add job description");
      return;
    } else if (description.length < 100) {
      toast.error("Description must be at least 100 characters.");
      return;
    } else if (description.length > 1500) {
      toast.error("Description must be at most 1500 characters.");
      return;
    }

    if (!selectedState) {
      toast.error("Please select a state");
      return;
    }
    if (!selectedCity) {
      toast.error("Please select a city");
      return;
    }
    if (!zipCode) {
      toast.error("Please enter zip code");
      return;
    } else if (zipCode.length < 5) {
      toast.error("Zip code must be 5 digits.");
      return;
    }

    if (!jobCategory) {
      toast.error("Please enter job category");
      return;
    }

    if (!employmentType) {
      toast.error("Please select employment type");
      return;
    }
    if (!contactValue) {
      toast.error(`Please enter ${contactOption}`);
      return;
    }

    let applicationLink = "";
    let applicationPhone = "";
    let applicationEmail = "";

    if (contactOption === "Application Link") {
      if (!/^https?:\/\//.test(contactValue)) {
        toast.error("Please enter a valid link starting with https://");
        return;
      }
      applicationLink = contactValue;
    } else if (contactOption === "Phone") {
      if (!/^\(\d{3}\)\s\d{3}\s\d{4}$/.test(contactValue)) {
        toast.error("Please enter a valid phone number");
        return;
      }
      applicationPhone = contactValue;
    } else if (contactOption === "Email") {
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contactValue)) {
        toast.error("Please enter a valid email address");
        return;
      }
      applicationEmail = contactValue;
    }

    // Save job data in context
    const jobData = {
      jobTitle,
      description,
      state: fullStateName,
      city: selectedCity,
      zipCode,
      workplace: workplace || null, // Optional field
      jobCategory,
      employmentType,
      shiftType: shiftType || null, // Optional field
      pay: pay || null, // Optional field
      applicationTypeValue:applicationLink || applicationPhone || applicationEmail,
      applicationType:contactOption
    };

    setServiceData(jobData);

    navigate("/job-review", {
      state: { jobData },
    });
  };

  const contact = {
    "Application Link": { label: "Application link", type: "url", placeholder: "https://example.com/apply" },
    Phone: { label: "Phone number", type: "tel", placeholder: "(123) 456 7890" },
    Email: { label: "Email address", type: "email", placeholder: "jobs@example.com" },
  }[contactOption];

  return (
    <ListingForm
      kind="job"
      onSubmit={handleSubmit}
      submitLabel="Review job post"
      preview={
        <CardPreview>
          <JobCard
            job={{
              jobTitle: jobTitle || "Your job title",
              jobCategory: jobCategory || "Category",
              description: description || "Your description appears here.",
              city: selectedCity || "City",
              state: selectedState || "State",
              zipCode,
              employmentType,
              workplace,
              shiftType,
              pay,
            }}
          />
        </CardPreview>
      }
      checklist={[
        ["Title, category and job type", Boolean(jobTitle.length >= 4 && jobCategory && employmentType)],
        ["Description", description.length >= 100 && description.length <= 1500],
        ["State, city and zip code", Boolean(selectedState && selectedCity && zipCode.length === 5)],
        ["How to apply", Boolean(contactValue)],
      ]}
    >
      <Section title="The role">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Job title" htmlFor="jobTitle">
            <input
              id="jobTitle"
              type="text"
              value={jobTitle}
              onChange={(e) => setJobTitle(e.target.value)}
              placeholder="Software Engineer"
              className="field"
            />
          </Field>
          <Field label="Category" htmlFor="jobCategory">
            <input
              id="jobCategory"
              type="text"
              value={jobCategory}
              onChange={(e) => setJobCategory(e.target.value)}
              placeholder="Engineering, Marketing, Healthcare"
              className="field"
            />
          </Field>
        </div>
        <Field label="Employment type">
          <Chips
            label="Employment type"
            options={["Full-time", "Part-time", "Contract", "Internship"]}
            value={employmentType}
            onChange={setEmploymentType}
          />
        </Field>
        <div className="grid gap-4 xl:grid-cols-2">
          <Field label="Workplace" optional>
            <Chips label="Workplace" options={["On-site", "Remote", "Hybrid"]} value={workplace} onChange={setWorkplace} clearable />
          </Field>
          <Field label="Shift" optional>
            <Chips
              label="Shift"
              options={["Day Shift", "Night Shift", "Swing Shift", "Flexible Shift"]}
              value={shiftType}
              onChange={setShiftType}
              clearable
            />
          </Field>
        </div>
        <Field label="Pay range" htmlFor="pay" optional>
          <input
            id="pay"
            type="text"
            value={pay}
            onChange={(e) => setPay(e.target.value)}
            placeholder="$50,000-$70,000 or $25/hour"
            className="field"
          />
        </Field>
      </Section>

      <Section title="Description">
        <Field
          label="What the job involves"
          htmlFor="description"
          aside={description.length < 100 ? `${100 - description.length} more to go` : `${description.length}/1500`}
        >
          <textarea
            id="description"
            rows={5}
            maxLength={1500}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Responsibilities, requirements and benefits"
            className="field resize-y"
          />
        </Field>
      </Section>

      <Section title="Location">
        <div className="grid gap-4 sm:grid-cols-3">
          <Field label="State">
            <StateSelect
              countryid={233}
              defaultName={selectedState}
              onChange={(e) => {
                setstateid(e.id);
                if (e.name !== selectedState) setSelectedCity("");
                setFullStateName(e.name);
                setSelectedState(e.name);
              }}
              placeHolder="Select state"
            />
          </Field>
          <Field label="City">
            <CitySelect
              countryid={233}
              stateid={stateid}
              defaultName={selectedCity}
              onChange={(e) => setSelectedCity(e.name)}
              placeHolder="Select city"
            />
          </Field>
          <Field label="Zip code" htmlFor="zipCode">
            <input
              id="zipCode"
              type="text"
              inputMode="numeric"
              placeholder="12345"
              value={zipCode}
              onChange={(e) => setZipCode(e.target.value.replace(/\D/g, "").slice(0, 5))}
              className="field"
            />
          </Field>
        </div>
      </Section>

      <Section title="How to apply">
        <Chips
          label="Contact option"
          options={["Application Link", "Phone", "Email"]}
          value={contactOption}
          onChange={(value) => {
            setContactOption(value);
            setContactValue("");
          }}
        />
        <Field label={contact.label} htmlFor="contactValue">
          <input
            id="contactValue"
            type={contact.type}
            placeholder={contact.placeholder}
            value={contactValue}
            onChange={(e) =>
              setContactValue(contactOption === "Phone" ? formatPhone(e.target.value) : e.target.value)
            }
            className="field"
          />
        </Field>
      </Section>
    </ListingForm>
  );
};

export default AddJobForm;
