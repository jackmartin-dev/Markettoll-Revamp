import { useContext, useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { FiGlobe, FiMail, FiMapPin, FiPhone } from "react-icons/fi";
import axios from "axios";
import { BASE_URL } from "../../api/api";
import { AuthContext } from "../../context/authContext";
import { toast } from "react-toastify";
import { PageBack } from "../../components/ui/PageHeader";
import ReviewLayout, { NoPostingsModal } from "../../components/ui/ReviewLayout";

const ServiceReviewPage = () => {
  const navigate = useNavigate();
  const { user } = useContext(AuthContext);
  // const { serviceData } = useContext(ProductDataReview);
  const [loading, setLoading] = useState(false);
  const [openModal, setOpenModal] = useState(false);
  const location = useLocation();
  const serviceData = location?.state?.serviceData;
  // console.log(serviceData);

  useEffect(() => {
    if (!serviceData) {
      return navigate("/add-service");
    }
  }, [serviceData]);

  const uploadService = async () => {
    setLoading(true);
    try {
      const formData = new FormData();

      serviceData?.productImages.forEach((productImages) => {
        formData.append("images", productImages);
      });

      formData.append("displayImageIndex", serviceData?.coverImageIndex);
      formData.append("name", serviceData?.serviceName);
      formData.append("description", serviceData?.description?.trim());
      formData.append("country", "United States");
      formData.append("state", serviceData?.selectedState);
      formData.append("city", serviceData?.selectedCity);
      formData.append("zipCode", serviceData?.zipCode);
      formData.append("website", serviceData?.website);
      formData.append("telephone", serviceData?.telephone);
      formData.append("email", serviceData?.email);

      formData.append("price", serviceData?.price);

      const response = await axios.post(`${BASE_URL}/users/service`, formData, {
        headers: {
          Authorization: `Bearer ${user?.token}`,
          "Content-Type": "multipart/form-data",
        },
      });

      // console.log("Service uploaded successfully:", response.data);
      if (response.data.success) {
        toast.success(response.data.message);
        localStorage.setItem("serviceId", JSON.stringify(response.data.data));
        navigate("/boost-service", {
          state: {
            from: window.location.href,
            type: "service",
            id: response?.data?.data?._id,
          },
        });
        return response.data;
      }
    } catch (error) {
      console.error("Error uploading service:", error);
      toast.error(error?.response?.data?.message || "Something went wrong");
      if (error.status == 409 || error.status == 403) setOpenModal(true);
    } finally {
      setLoading(false);
    }
  };

  const handleNavigateBack = () => {
    navigate("/add-service", {
      state: { serviceData: location?.state?.serviceData },
    });
  };

  if (!serviceData) return null;

  return (
    <>
      <PageBack onClick={handleNavigateBack} />
      <ReviewLayout
        files={serviceData.productImages}
        cover={serviceData.coverImageIndex}
        name={serviceData.serviceName}
        price={serviceData.price}
        tags={["Service"]}
        description={serviceData.description}
        facts={[
          [FiMapPin, "Location", `${serviceData.selectedCity}, ${serviceData.selectedState} ${serviceData.zipCode}`],
          [FiGlobe, "Website", serviceData.website],
          [FiPhone, "Telephone", serviceData.telephone],
          [FiMail, "Email", serviceData.email],
        ]}
        publishLabel="Post listing"
        onPublish={uploadService}
        onEdit={handleNavigateBack}
        loading={loading}
      />
      <NoPostingsModal open={openModal} onClose={() => setOpenModal(false)} />
    </>
  );
};

export default ServiceReviewPage;
