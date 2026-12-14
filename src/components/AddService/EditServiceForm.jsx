import { useContext, useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import axios from "axios";
import { toast } from "react-toastify";
import { AuthContext } from "../../context/authContext";
import { BASE_URL } from "../../api/api";
import { Field, MoneyInput, Section } from "../ui/ListingForm";
import { FormSkeleton } from "../ui/Skeletons";
import { EditListing, Locked, Photos } from "../ui/EditListing";

const EditServiceForm = () => {
  const [service, setService] = useState(null);
  const [price, setPrice] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const navigate = useNavigate();
  const { serviceId } = useParams();
  const { user } = useContext(AuthContext);

  useEffect(() => {
    axios
      .get(`${BASE_URL}/users/service/${serviceId}`, {
        headers: { Authorization: `Bearer ${user?.token}` },
      })
      .then((res) => {
        setService(res?.data?.data);
        setPrice(res?.data?.data?.price ?? "");
      })
      .catch((error) => toast.error(error?.response?.data?.message))
      .finally(() => setLoading(false));
  }, []);

  // Whole amounts of one dollar or more.
  const changePrice = (value) => {
    const digits = value.replace(/[^0-9]/g, "");
    if (digits === "" || Number(digits) >= 1) setPrice(digits);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!price) return toast.error("Please add price");
    if (price <= 0) return toast.error("Price can not be 0");

    setSaving(true);
    try {
      const response = await axios.put(
        `${BASE_URL}/users/service/${serviceId}`,
        { price },
        { headers: { Authorization: `Bearer ${user?.token}` } }
      );
      if (response.data.success) {
        toast.success(response.data.message);
        navigate(`/services/${response?.data?.data?._id}`);
      }
    } catch (error) {
      console.error("Error updating service:", error);
      toast.error(error?.response?.data?.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <FormSkeleton fields={4} />;

  return (
    <EditListing onSubmit={handleSubmit} saving={saving} onCancel={() => navigate(-1)}>
      <Photos images={service?.images} />

      <Section title="Price">
        <Field label="Price" htmlFor="price">
          <MoneyInput id="price" value={price} onChange={changePrice} />
        </Field>
      </Section>

      <Locked
        title="Listing details"
        rows={[
          ["Service name", service?.name],
          ["Description", service?.description],
          ["Location", [service?.city, service?.state].filter(Boolean).join(", ")],
        ]}
      />
    </EditListing>
  );
};

export default EditServiceForm;
