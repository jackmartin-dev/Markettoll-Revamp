import { useContext, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { ProductDataReview } from "../../context/addProduct";
import { toast } from "react-toastify";
import { CitySelect, StateSelect } from "../ui/LocationSelect";
import { Field, ListingForm, MoneyInput, PhotoPicker, CardPreview, Section, useFileUrls } from "../ui/ListingForm";
import { formatPhone } from "../ui/listingInput";
import ServiceCard from "../Global/ServiceCard";

const AddServiceForm = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [stateid, setstateid] = useState(0);

  const [productImages, setProductImages] = useState(
    location?.state?.serviceData?.productImages || []
  );
  const [serviceName, setServiceName] = useState(
    location?.state?.serviceData?.serviceName || ""
  );
  const [description, setDescription] = useState(
    location?.state?.serviceData?.description || ""
  );
  const [price, setPrice] = useState(location?.state?.serviceData?.price || "");
  const [selectedState, setSelectedState] = useState(
    location?.state?.serviceData?.selectedState || ""
  );
  const [selectedCity, setSelectedCity] = useState(
    location?.state?.serviceData?.selectedCity || ""
  );
  const [coverImageIndex, setCoverImageIndex] = useState(
    location?.state?.serviceData?.coverImageIndex ?? ""
  );
  const [zipCode, setZipCode] = useState(
    location?.state?.serviceData?.zipCode || ""
  );
  const [telephone, setTelephone] = useState(
    location?.state?.serviceData?.telephone || ""
  );
  const [website, setWebsite] = useState(
    location?.state?.serviceData?.website || ""
  );
  const [email, setEmail] = useState(location?.state?.serviceData?.email || "");
  const { setServiceData } = useContext(ProductDataReview);

  const [fullStateName, setFullStateName] = useState(
    location?.state?.serviceData?.selectedState || ""
  );

  const handleSubmit = (e) => {
    e.preventDefault();
    if (productImages.length == 0) {
      toast.error("Please upload service images");
      return;
    } else if (productImages.length < 3) {
      toast.error("At least three images are required");
      return;
    }
    if (coverImageIndex === "") {
      toast.error("Please choose a cover image");
      return;
    }
    if (!serviceName) {
      toast.error("Please enter service name");
      return;
    } else if (serviceName.length < 4) {
      toast.error("Service name must be at least 4 characters long.");
      return;
    }
    if (!description) {
      toast.error("Please add description");
      return;
    } else if (description.length < 100) {
      toast.error("Description can not be less than 100 characters");
      return;
    } else if (description.length > 1500) {
      toast.error("Description must be at most 1500 characters long.");
      return;
    }

    if (!price) {
      toast.error("Please add price");
      return;
    } else if (price <= 0) {
      toast.error("Price can not be 0");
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
    }
    if (!website || website === "https://") {
      toast.error("Please enter website");
      return;
    }
    if (!telephone) {
      toast.error("Please enter telephone");
      return;
    }
    if (!email) {
      toast.error("Please enter email");
      return;
    }

    setServiceData({
      productImages,
      serviceName,
      description,
      price,
      selectedState: fullStateName,
      selectedCity,
      coverImageIndex,
      zipCode,
      website,
      telephone,
      email,
    });
    navigate("/service-review", {
      state: {
        serviceData: {
          productImages,
          serviceName,
          description,
          price,
          selectedState: fullStateName,
          selectedCity,
          coverImageIndex,
          zipCode,
          website,
          telephone,
          email,
        },
      },
    });
  };

  const imageUrls = useFileUrls(productImages);

  return (
    <ListingForm
      kind="service"
      onSubmit={handleSubmit}
      submitLabel="Review listing"
      preview={
        <CardPreview>
          <ServiceCard
            service={{
              name: serviceName || "Your service name",
              description,
              price: price || 0,
              images: imageUrls.map((url, i) => ({ url, displayImage: i === coverImageIndex })),
            }}
          />
        </CardPreview>
      }
      checklist={[
        ["At least 3 photos", productImages.length >= 3],
        ["Name and description", serviceName.length >= 4 && description.length >= 100 && description.length <= 1500],
        ["Price", Number(price) > 0],
        ["State, city and zip code", Boolean(selectedState && selectedCity && zipCode)],
        ["Contact details", Boolean(website && website !== "https://" && telephone && email)],
      ]}
    >
      <Section title="Photos" hint="3 to 5 photos. Drop them here or click to pick.">
        <PhotoPicker images={productImages} setImages={setProductImages} cover={coverImageIndex} setCover={setCoverImageIndex} />
      </Section>

      <Section title="Details">
        <div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_200px]">
          <Field label="Service name" htmlFor="serviceName" aside={`${serviceName.length}/55`}>
            <input
              id="serviceName"
              type="text"
              maxLength={55}
              value={serviceName}
              onChange={(e) => setServiceName(e.target.value)}
              placeholder="Home deep cleaning"
              className="field"
            />
          </Field>
          <Field label="Price" htmlFor="price">
            <MoneyInput id="price" value={price} onChange={setPrice} />
          </Field>
        </div>
        <Field
          label="Description"
          htmlFor="description"
          aside={description.length < 100 ? `${100 - description.length} more to go` : `${description.length}/1500`}
        >
          <textarea
            id="description"
            rows={4}
            maxLength={1500}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="What's included, how long it takes, your experience"
            className="field resize-y"
          />
        </Field>
      </Section>

      <Section title="Where you work">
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

      <Section title="How customers reach you">
        <Field label="Website" htmlFor="website">
          <div className="field flex items-center gap-1 focus-within:border-brand focus-within:ring-4 focus-within:ring-brand/15">
            <span className="text-muted">https://</span>
            <input
              id="website"
              type="text"
              placeholder="example.com"
              value={website.replace(/^https:\/\//, "")}
              onChange={(e) => setWebsite("https://" + e.target.value.replace(/^https?:\/\//, ""))}
              className="w-full bg-transparent outline-none"
            />
          </div>
        </Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Telephone" htmlFor="telephone">
            <input
              id="telephone"
              type="tel"
              placeholder="(123) 456 7890"
              value={telephone}
              onChange={(e) => setTelephone(formatPhone(e.target.value))}
              className="field"
            />
          </Field>
          <Field label="Email" htmlFor="email">
            <input
              id="email"
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="field"
            />
          </Field>
        </div>
      </Section>
    </ListingForm>
  );
};

export default AddServiceForm;
