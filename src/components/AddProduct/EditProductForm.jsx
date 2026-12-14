import { useContext, useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import axios from "axios";
import { toast } from "react-toastify";
import { FiMinus, FiPlus } from "react-icons/fi";
import { AuthContext } from "../../context/authContext";
import { BASE_URL } from "../../api/api";
import { PageBack } from "../ui/PageHeader";
import { CardPreview, Field, MoneyInput, Section } from "../ui/ListingForm";
import ListingTile from "../ui/ListingTile";
import { FormSkeleton } from "../ui/Skeletons";
import { EditListing, Locked, Photos } from "../ui/EditListing";

const EditProductForm = () => {
  const [product, setProduct] = useState(null);
  const [price, setPrice] = useState("");
  const [quantity, setQuantity] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const { productId } = useParams();
  const { user, userProfile } = useContext(AuthContext);
  const navigate = useNavigate();

  useEffect(() => {
    axios
      .get(`${BASE_URL}/users/product/${productId}`, {
        headers: { Authorization: `Bearer ${user?.token}` },
      })
      .then((res) => {
        const data = res?.data?.data;
        setProduct(data);
        setPrice(data?.price ?? "");
        setQuantity(data?.quantity ?? "");
      })
      .catch((error) => toast.error(error?.response?.data?.message))
      .finally(() => setLoading(false));
  }, []);

  const goBack = () => {
    if (window.history.length > 1) navigate(-1);
    else navigate("/add-service-or-product");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!price) return toast.error("Please add price");
    if (price <= 0) return toast.error("Price can not be 0");
    if (!quantity) return toast.error("Please add quantity");
    if (quantity <= 0) return toast.error("Quantity can not be zero");

    setSaving(true);
    try {
      const response = await axios.put(
        `${BASE_URL}/users/product/${productId}`,
        { price, quantity },
        { headers: { Authorization: `Bearer ${user?.token}` } }
      );
      if (response.data.success) {
        toast.success(response.data.message);
        navigate(`/products/${response?.data?.data?._id}`);
      }
    } catch (error) {
      console.error("Error updating product:", error);
      toast.error(error?.response?.data?.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <FormSkeleton fields={4} />;

  const method = product?.fulfillmentMethod;

  return (
    <>
      <PageBack onClick={goBack} />
      <EditListing
        onSubmit={handleSubmit}
        saving={saving}
        onCancel={goBack}
        preview={
          product && (
            <CardPreview>
              <ListingTile
                product={{ ...product, price: price || 0, quantity: quantity || 0, pricing: undefined, sellerDetails: userProfile }}
              />
            </CardPreview>
          )
        }
      >
        <Photos images={product?.images} />

        <Section title="Price and stock">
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
          </div>
        </Section>

        <Locked
          title="Listing details"
          rows={[
            ["Product name", product?.name],
            ["Description", product?.description],
            ["Location", [product?.city, product?.state].filter(Boolean).join(", ")],
            ["How buyers get it", [method?.selfPickup && "Self pickup", method?.delivery && "Delivery"].filter(Boolean).join(" and ")],
          ]}
        />
      </EditListing>
    </>
  );
};

export default EditProductForm;
