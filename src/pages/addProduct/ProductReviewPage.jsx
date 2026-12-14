import { useContext, useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { FiHome, FiMapPin, FiPackage, FiTruck } from "react-icons/fi";
import { AuthContext } from "../../context/authContext";
import { toast } from "react-toastify";
import axios from "axios";
import { BASE_URL } from "../../api/api";
import { PageBack } from "../../components/ui/PageHeader";
import ReviewLayout, { NoPostingsModal } from "../../components/ui/ReviewLayout";

const ProductReviewPage = () => {
  const navigate = useNavigate();
  // const { productData } = useContext(ProductDataReview);
  const { user } = useContext(AuthContext);
  const [openModal, setOpenModal] = useState(false);
  const [loading, setLoading] = useState(false);
  const { state } = useLocation();
  const handleNavigate = () => {
    navigate("/add-product", { state: { productData: state?.productData } });
  };
  useEffect(() => {
    if (!state?.productData) navigate("/add-product", { replace: true });
  }, [state]);

  const uploadProduct = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const formData = new FormData();

      state?.productData?.productImages.forEach((productImages) => {
        formData.append("images", productImages);
      });

      formData.append("displayImageIndex", state?.productData?.coverImageIndex);
      formData.append("name", state?.productData?.productName);
      formData.append("description", state?.productData?.description);
      formData.append("category", state?.productData?.productCategory);
      formData.append("subCategory", state?.productData?.productSubCategory);
      formData.append("country", "United States");
      formData.append("state", state?.productData?.selectedState);
      formData.append("city", state?.productData?.selectedCity);
      formData.append(
        "fulfillmentMethod",
        JSON.stringify(state?.productData?.fulfillmentMethod)
      );
      formData.append("pickupAddress", state?.productData?.pickupAddress || "");
      formData.append("price", state?.productData?.price);
      formData.append("quantity", state?.productData?.quantity);

      const response = await axios.post(`${BASE_URL}/users/product`, formData, {
        headers: {
          Authorization: `Bearer ${user?.token}`,
          "Content-Type": "multipart/form-data",
        },
      });

      // Handle success
      // console.log("Product uploaded successfully:", response.data);
      toast.success(response.data.message);
      navigate("/would-you-boost-your-product", {
        state: {
          from: window.location.href,
          type: "product",
          id: response?.data?.data?._id,
        },
      });
      localStorage.setItem("product", JSON.stringify(response.data));
      return response.data;
    } catch (error) {
      // console.error("Error uploading product:", error);
      toast.error(error?.response?.data?.message || "Something went wrong");
      if (error.status == 409 || error.status == 403) setOpenModal(true);
    } finally {
      setLoading(false);
    }
  };
  const data = state?.productData;
  if (!data) return null;

  const address = data.pickupAddress;
  const addressLine =
    typeof address === "string"
      ? address
      : [address?.apartment_suite, address?.streetAddress, address?.city, address?.state, address?.zipCode]
          .filter(Boolean)
          .join(", ");
  const { selfPickup, delivery } = data.fulfillmentMethod;

  return (
    <>
      <PageBack onClick={handleNavigate} />
      <ReviewLayout
        files={data.productImages}
        cover={data.coverImageIndex}
        name={data.productName}
        price={data.price}
        tags={[data.productCategory, data.productSubCategory]}
        description={data.description}
        facts={[
          [FiMapPin, "Location", `${data.selectedCity}, ${data.selectedState}`],
          [FiTruck, "Buyers get it by", [selfPickup && "Self pickup", delivery && "Delivery"].filter(Boolean).join(" or ")],
          [FiHome, "Pickup address", selfPickup && addressLine],
          [FiPackage, "Quantity", data.quantity],
        ]}
        publishLabel="Post listing"
        onPublish={uploadProduct}
        onEdit={handleNavigate}
        loading={loading}
      />
      <NoPostingsModal open={openModal} onClose={() => setOpenModal(false)} />
    </>
  );
};

export default ProductReviewPage;
