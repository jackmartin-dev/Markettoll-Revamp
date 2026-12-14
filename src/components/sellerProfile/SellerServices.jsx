import React, { useContext, useEffect, useState } from "react";
import ProductCard from "../Global/ProductCard";
import { AuthContext } from "../../context/authContext";
import axios from "axios";
import { BASE_URL } from "../../api/api";
import ServiceCard from "../Global/ServiceCard";
import { useParams } from "react-router-dom";
import { FiBox } from "react-icons/fi";
import { SkeletonGrid } from "../ui/Skeletons";
import EmptyState from "../ui/EmptyState";

const SellerServices = () => {
  const [myServices, setMyServices] = useState([]);
  const { user } = useContext(AuthContext);
  const { sellerId } = useParams();
  const [loading, setLoading] = useState(false);

  const fetchUserServices = async () => {
    setLoading(true);
    try {
      const res = await axios.get(
        `${BASE_URL}/users/seller-services/${sellerId}?page=1`,
        {
          headers: {
            Authorization: `Bearer ${user?.token}`,
          },
        }
      );
      setMyServices(res?.data?.data);
    } catch (error) {
      console.log(
        "error while fetching services >>>",
        error?.response?.data?.message
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUserServices();
  }, []);
  const grid = "mt-6 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3 xl:grid-cols-4";

  if (loading) {
    return <SkeletonGrid count={8} className={grid} />;
  }
  if (!myServices?.length) {
    return <EmptyState icon={FiBox} title="No services yet" text="This seller hasn't listed any services." />;
  }
  return (
    <div className={grid}>
      {myServices.map((service, index) => (
        <ServiceCard service={service} key={service?._id || index} />
      ))}
    </div>
  );
};

export default SellerServices;
