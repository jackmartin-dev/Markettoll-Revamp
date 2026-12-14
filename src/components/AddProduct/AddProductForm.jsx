import { useContext, useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { FiMapPin, FiMinus, FiPlus, FiTruck } from "react-icons/fi";
import { AuthContext } from "../../context/authContext";
import { toast } from "react-toastify";
import axios from "axios";
import { BASE_URL } from "../../api/api";
import { CitySelect, StateSelect } from "../ui/LocationSelect";
import Select from "../ui/Select";
import { Field, ListingForm, MoneyInput, PhotoPicker, CardPreview, Section, useFileUrls } from "../ui/ListingForm";
import ListingTile from "../ui/ListingTile";

const AddProductForm = () => {
  const { user, userProfile } = useContext(AuthContext);
  const location = useLocation();
  const product = location?.state?.productData;
  const [productName, setProductName] = useState(
    product ? product?.productName : ""
  );
  const [productCategory, setProductCategory] = useState(
    product ? product?.productCategory : ""
  );
  const [productSubCategory, setProductSubCategory] = useState(
    product ? product?.productSubCategory : ""
  );
  const [description, setDescription] = useState(
    product ? product?.description : ""
  );
  const [price, setPrice] = useState(product ? product?.price : "");
  const [productImages, setProductImages] = useState(
    product ? product?.productImages : []
  );
  const [selectedCity, setSelectedCity] = useState(product?.selectedCity || "");
  const [quantity, setQuantity] = useState(product ? product?.quantity : 1);
  const [selfPickup, setSelfPickup] = useState(
    product?.fulfillmentMethod?.selfPickup || false
  );
  const [delivery, setDelivery] = useState(
    product?.fulfillmentMethod?.delivery || false
  );
  const [pickupAddress, setPickupAddress] = useState("");
  const [isPickupAddressSameAsProfile, setIsPickupAddressSameAsProfile] =
    useState(false);
  const [coverImageIndex, setCoverImageIndex] = useState(product?.coverImageIndex ?? "");
  const navigate = useNavigate();
  const [productCategories, setProductCategories] = useState([]);
  const [stateFullName, setStateFullName] = useState(product?.selectedState || "");
  const [stateid, setstateid] = useState(0);

  const fetchProductCategories = async () => {
    try {
      const res = await axios.get(`${BASE_URL}/users/product-categories`, {
        headers: {
          Authorization: `Bearer ${user?.token}`,
        },
      });
      setProductCategories(res?.data?.data);
    } catch (error) {
      console.log(
        "err while fetching product categories",
        error?.response?.data
      );
    }
  };

  useEffect(() => {
    fetchProductCategories();
  }, []);

  const productPickupAddress = userProfile?.pickupAddress;

  const selectedCategory = productCategories.find(
    (category) => category.name === productCategory
  );
  const subcategories = selectedCategory ? selectedCategory?.subCategories : [];
  const handleCategoryChange = (e) => {
    setProductCategory(e.target.value);
    setProductSubCategory("");
  };

  const handleSubCategoryChange = (e) => {
    setProductSubCategory(e.target.value);
  };

  const uploadProduct = async (e) => {
    e.preventDefault();
    if (productImages === null || productImages.length === 0) {
      toast.error("Please upload product images");
      return;
    }
    if (productImages === null || productImages.length < 3) {
      toast.error("Please upload atleast 3 product images");
      return;
    }
    if (coverImageIndex === "") {
      toast.error("Please choose a cover image");
      return;
    }
    if (!productName) {
      toast.error("Please enter product name");
      return;
    }
    if (!productCategory) {
      toast.error("Please choose a product category");
      return;
    }
    if (!productSubCategory) {
      toast.error("Please choose a product sub category");
      return;
    }
    if (!price) {
      toast.error("Please enter price");
      return;
    } else if (Number(price) <= 0) {
      toast.error("Price can not be 0");
      return;
    }
    if (!description.trim()) {
      toast.error("Please write a description for the product");
      return;
    }
    if (!stateFullName) {
      toast.error("Please select a state");
      return;
    }
    if (!selectedCity) {
      toast.error("Please select a city");
      return;
    }
    if (!quantity) {
      toast.error("Please enter quantity");
      return;
    } else if (quantity <= 0) {
      toast.error("Quantity can not be 0");
      return;
    }
    if (!selfPickup && !delivery) {
      toast.error("Please choose a fulfillment method.");
      return;
    }

    navigate("/product-review", {
      state: {
        productData: {
          productName,
          description: description.trim(),
          productCategory,
          productSubCategory,
          selectedState: stateFullName,
          selectedCity,
          fulfillmentMethod: { selfPickup, delivery },
          pickupAddress: isPickupAddressSameAsProfile
            ? productPickupAddress
            : pickupAddress,
          price,
          quantity,
          productImages,
          coverImageIndex,
        },
      },
    });
  };

  const imageUrls = useFileUrls(productImages);
  const saved = productPickupAddress;
  const savedLine = [saved?.apartment_suite, saved?.streetAddress, saved?.city, saved?.state, saved?.zipCode]
    .filter(Boolean)
    .join(", ");

  return (
    <ListingForm
      kind="product"
      onSubmit={uploadProduct}
      submitLabel="Review listing"
      preview={
        <CardPreview>
          <ListingTile
            product={{
              name: productName || "Your product name",
              price: price || 0,
              images: imageUrls.map((url, i) => ({ url, displayImage: i === coverImageIndex })),
              city: selectedCity,
              state: stateFullName,
              quantity: quantity || 0,
              fulfillmentMethod: { selfPickup, delivery },
              sellerDetails: userProfile,
            }}
          />
        </CardPreview>
      }
      checklist={[
        ["At least 3 photos", productImages.length >= 3],
        ["Name, category and description", Boolean(productName && productCategory && productSubCategory && description.trim())],
        ["Price and quantity", Number(price) > 0 && Number(quantity) > 0],
        ["State and city", Boolean(stateFullName && selectedCity)],
        ["Pickup or delivery", selfPickup || delivery],
      ]}
    >
      <Section title="Photos" hint="3 to 5 photos. Drop them here or click to pick.">
        <PhotoPicker images={productImages} setImages={setProductImages} cover={coverImageIndex} setCover={setCoverImageIndex} />
      </Section>

      <Section title="Details">
        <Field label="Product name" htmlFor="productName" aside={`${productName.length}/55`}>
          <input
            id="productName"
            type="text"
            maxLength={55}
            value={productName}
            onChange={(e) => setProductName(e.target.value)}
            placeholder="Xbox Series X 1 TB"
            className="field"
          />
        </Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Category" htmlFor="productCategory">
            <Select id="productCategory" value={productCategory} onChange={handleCategoryChange}>
              <option value="">Select category</option>
              {productCategories.map((category) => (
                <option key={category.name} value={category.name}>
                  {category.name}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Sub category" htmlFor="productSubCategory">
            <Select
              id="productSubCategory"
              value={productSubCategory}
              onChange={handleSubCategoryChange}
              disabled={!productCategory}
            >
              <option value="">{productCategory ? "Select sub category" : "Pick a category first"}</option>
              {subcategories?.map((sub) => (
                <option key={sub?.name} value={sub?.name}>
                  {sub?.name}
                </option>
              ))}
            </Select>
          </Field>
        </div>
        <Field label="Description" htmlFor="description">
          <textarea
            id="description"
            rows={4}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Condition, size, what's in the box"
            className="field resize-y"
          />
        </Field>
      </Section>

      <Section title="Price and location">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Price" htmlFor="price">
            <MoneyInput id="price" value={price} onChange={setPrice} />
          </Field>
          <Field label="Quantity" htmlFor="quantity">
            <div className="flex items-center gap-2">
              <button
                type="button"
                aria-label="One less"
                disabled={Number(quantity) <= 1}
                onClick={() => setQuantity(Number(quantity) - 1)}
                className="btn-secondary !h-11 !w-11 shrink-0 !p-0"
              >
                <FiMinus />
              </button>
              <input
                id="quantity"
                type="text"
                inputMode="numeric"
                value={quantity}
                onChange={(e) => setQuantity(e.target.value.replace(/\D/g, ""))}
                className="field !w-24 text-center"
              />
              <button
                type="button"
                aria-label="One more"
                onClick={() => setQuantity(Number(quantity) + 1)}
                className="btn-secondary !h-11 !w-11 shrink-0 !p-0"
              >
                <FiPlus />
              </button>
            </div>
          </Field>
          <Field label="State">
            <StateSelect
              countryid={233}
              defaultName={stateFullName}
              onChange={(e) => {
                setstateid(e.id);
                if (e.name !== stateFullName) setSelectedCity("");
                setStateFullName(e.name);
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
        </div>
      </Section>

      <Section title="How buyers get it" hint="Pick one or both.">
        <div className="grid gap-3 sm:grid-cols-2">
          {[
            [FiMapPin, "Self pickup", "Buyers collect it from you", selfPickup, setSelfPickup],
            [FiTruck, "Delivery", "You send it to the buyer", delivery, setDelivery],
          ].map(([Icon, title, text, on, set]) => (
            <label
              key={title}
              className={`flex cursor-pointer items-center gap-3 rounded-3xl border p-4 transition has-[:focus-visible]:ring-4 has-[:focus-visible]:ring-brand/20 ${
                on ? "border-brand bg-brand-soft" : "border-line hover:border-brand/60"
              }`}
            >
              <Icon className="shrink-0 text-xl text-brand-deep" />
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-bold">{title}</span>
                <span className="block text-xs text-muted">{text}</span>
              </span>
              <input type="checkbox" checked={on} onChange={(e) => set(e.target.checked)} className="h-5 w-5 accent-brand" />
            </label>
          ))}
        </div>
        {selfPickup && (
          <div className="enter space-y-2">
            <Field label="Pickup address" htmlFor="pickupAddress">
              <input
                id="pickupAddress"
                type="text"
                placeholder="Suite 104, Lane 04, Abbeville, Alabama"
                value={isPickupAddressSameAsProfile ? savedLine : pickupAddress}
                disabled={isPickupAddressSameAsProfile}
                onChange={(e) => setPickupAddress(e.target.value)}
                className="field disabled:bg-canvas"
              />
            </Field>
            {savedLine && (
              <label className="flex w-fit cursor-pointer items-center gap-2 text-sm font-medium">
                <input
                  type="checkbox"
                  checked={isPickupAddressSameAsProfile}
                  onChange={(e) => setIsPickupAddressSameAsProfile(e.target.checked)}
                  className="h-4 w-4 accent-brand"
                />
                Use the address on my profile
              </label>
            )}
          </div>
        )}
      </Section>
    </ListingForm>
  );
};

export default AddProductForm;
