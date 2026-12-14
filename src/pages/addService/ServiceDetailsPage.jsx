import CoverBar from "../../components/ui/CoverBar";
import axios from "axios";
import React, { useContext, useEffect, useState } from "react";
import { IoIosStar } from "react-icons/io";
import { Link, useNavigate, useParams } from "react-router-dom";
import { BASE_URL } from "../../api/api";
import { AuthContext } from "../../context/authContext";
import ProductRating from "../../components/Global/ProductRating";
import { FaHeart } from "react-icons/fa6";
import { FiHeart } from "react-icons/fi";
import { toast } from "react-toastify";
import ServiceSellerAndRatings from "./ServiceSellerAndRatings";
import { DetailSkeleton } from "../../components/ui/Skeletons";
import { HiOutlineDotsVertical } from "react-icons/hi";
import { askLogin } from "../../components/ui/loginPrompt";
import { confirmAction, confirmUnsave } from "../../components/ui/confirm";

import ProductGallery from "../../components/ProductDetailPage/ProductGallery";
import { FiGlobe, FiMail, FiMapPin, FiMessageCircle, FiPhone } from "react-icons/fi";

const ServiceDetailsPage = () => {
  const [service, setService] = useState(null);
  const navigate = useNavigate();
  const { serviceId } = useParams();
  const { user } = useContext(AuthContext);
  const [displayImage, setDisplayImage] = useState(null);
  const { userProfile } = useContext(AuthContext);
  const [loading, setLoading] = useState(true);
  const [openDropdown, setOpenDropdown] = useState(false);

  const toggleDropdown = () => {
    setOpenDropdown(!openDropdown);
  };

  const handleFetchService = async () => {
    setLoading(true);
    const headers = user?.token
      ? { Authorization: `Bearer ${user?.token}` }
      : {};
    try {
      const res = await axios.get(`${BASE_URL}/users/service/${serviceId}`, {
        headers: headers,
      });
      // console.log("service details >>>>", res?.data?.data);
      setService(res?.data?.data);
    } catch (error) {
      // console.log("service details err >>>", error);
      toast.error(error?.response?.data?.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  const navigateToBoostPost = () => {
    navigate("/choose-package-to-boost-service", {
      state: { id: serviceId, type: "edit-service" },
    });
  };

  useEffect(() => {
    handleFetchService();
  }, []);

  useEffect(() => {
    if (service?.images?.length > 0) {
      const defaultDisplayImage =
        service.images.find((image) => image.displayImage === true) ||
        service.images[0];
      setDisplayImage(defaultDisplayImage);
    }
  }, [service]);


  const userDetail = {
    id: service?.sellerDetails?._id,
    lastMessage: {
      profileImage: service?.sellerDetails?.profileImage,
      profileName: service?.sellerDetails?.name,
      id: service?.sellerDetails?._id,
    },
  };

  const productAvgRating =
    (service?.avgRating?.oneStar * 1 +
      service?.avgRating?.twoStar * 2 +
      service?.avgRating?.threeStar * 3 +
      service?.avgRating?.fourStar * 4 +
      service?.avgRating?.fiveStar * 5) /
    (service?.avgRating?.oneStar +
      service?.avgRating?.twoStar +
      service?.avgRating?.threeStar +
      service?.avgRating?.fourStar +
      service?.avgRating?.fiveStar);
  const safeAvgRating = isNaN(productAvgRating) ? 0 : productAvgRating;

  const addServiceToWishlist = async () => {
    try {
      const res = await axios.post(
        `${BASE_URL}/users/wishlist-service/${serviceId}`,
        {},
        {
          headers: {
            Authorization: `Bearer ${user?.token}`,
          },
        }
      );
      // console.log("service add to wishlist res >>>>", res);
      if (res?.status === 201) {
        toast.success(res?.data?.message || "Service added to wishlist");
        handleFetchService();
      }
    } catch (error) {
      // console.log("err while adding servie to wishlist >>>", error);
      toast.error(error?.response?.data?.message);
    }
  };

  const handleRemoveFromFavorite = async () => {
    if (!(await confirmUnsave("service"))) return;
    try {
      const res = await axios.delete(
        `${BASE_URL}/users/wishlist-service/${serviceId}`,
        {},
        {
          headers: {
            Authorization: `Bearer ${user?.token}`,
          },
        }
      );
      // console.log("service removed from wishlist res >>>>", res);
      if (res?.status === 200) {
        toast.success(res?.data?.message || "Service removed from wishlist");
        handleFetchService();
      }
    } catch (error) {
      // console.log("err while removing servie from wishlist >>>", error);
      toast.error(error?.response?.data?.message);
    }
  };


  const deleteService = async () => {
    setOpenDropdown(false);
    const sure = await confirmAction({
      title: "Delete post?",
      message: "This removes the service. You can't undo it.",
    });
    if (!sure) return;
    try {
      const res = await axios.delete(`${BASE_URL}/users/service/${serviceId}`, {
        headers: {
          Authorization: `Bearer ${user?.token}`,
        },
      });
      // console.log("delete service res >>>>", res);
      if (res?.status === 200) {
        toast.success("Service deleted succesfully.");
        navigate("/");
      }
    } catch (error) {
      // console.log("err while deleting service >>>", error);
      toast.error(error?.response?.data?.message || "Something went wrong.");
    }
  };

  const handleNavigateToChat = () => {
    if (user) {
      navigate(`/chats`, { state: { data: userDetail } });
    } else {
      askLogin("chat with the seller");
    }
  };

  if (loading && !service) {
    return (
      <div className="shell py-8">
        <DetailSkeleton />
      </div>
    );
  }

  if (!service) {
    return (
      <div className="shell py-10">
        <p className="surface p-10 text-center text-muted">This service isn’t available.</p>
      </div>
    );
  }

  const isOwner = service.seller === userProfile?._id;
  const place = [service.city, service.state].filter(Boolean).join(", ");
  const seller = service.sellerDetails;
  const contacts = [
    [FiGlobe, "Website", service.website],
    [FiMail, "Email", service.email],
    [FiPhone, "Phone", service.telephone],
  ].filter(([, , value]) => value);
  const liked = Boolean(service.isWishListed);

  const likeButton = !isOwner && (
    <button
      type="button"
      onClick={() => (liked ? handleRemoveFromFavorite() : addServiceToWishlist())}
      aria-label={liked ? "Remove from favourites" : "Add to favourites"}
      aria-pressed={liked}
      className="grid h-12 w-12 shrink-0 place-items-center rounded-full border border-line bg-white text-xl"
    >
      {liked ? <FaHeart className="text-sale" /> : <FiHeart />}
    </button>
  );

  return (
    <div className="shell lg:py-6">
      <CoverBar />
      <div className="grid items-start gap-5 max-lg:block lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] lg:gap-8">
        <div data-recede className="recede-media relative min-w-0 max-lg:sticky max-lg:top-0 max-lg:-mx-4 lg:sticky lg:top-28">
          <ProductGallery images={service.images} name={service.name} cover />
        </div>

        <div className="min-w-0 space-y-4 max-lg:relative max-lg:-mx-4 max-lg:shadow-[0_-10px_30px_-12px_rgba(0,20,70,0.35)] max-lg:-mt-11 max-lg:rounded-t-[28px] max-lg:bg-white max-lg:px-4 max-lg:pt-5">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <span className="tag">Service</span>
              <h2 className="mt-2 break-words text-2xl font-black leading-tight tracking-tight lg:text-[34px]">
                {service.name}
              </h2>
              {place && (
                <p className="mt-1 flex items-center gap-1.5 text-sm text-muted">
                  <FiMapPin className="shrink-0" /> {place}
                </p>
              )}
            </div>
            {isOwner && service.seller === user?._id && (
              <div className="relative">
                <button
                  type="button"
                  onClick={toggleDropdown}
                  aria-label="Manage listing"
                  aria-expanded={openDropdown}
                  className="grid h-10 w-10 place-items-center rounded-full border border-line bg-white text-xl"
                >
                  <HiOutlineDotsVertical />
                </button>
                {openDropdown && (
                  <div className="absolute right-0 top-12 z-20 w-44 rounded-2xl border border-line bg-white p-1.5 shadow-float">
                    <Link to={`/services/edit-service/${serviceId}`} className="menu-item">
                      Edit
                    </Link>
                    <button type="button" className="menu-item" onClick={navigateToBoostPost}>
                      Boost Post
                    </button>
                    <button type="button" className="menu-item !text-sale" onClick={() => deleteService()}>
                      Delete
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>

          <p className="text-4xl font-black tracking-tight text-brand-deep">${Number(service.price).toFixed(2)}</p>

          <div className="surface flex items-center gap-3 p-4">
            <img
              src={seller?.profileImage || "/placeholder-profile-icon.png"}
              alt=""
              className="h-14 w-14 shrink-0 rounded-full object-cover"
            />
            <div className="min-w-0 flex-1">
              <p className="truncate font-bold">{seller?.name}</p>
              <div className="flex flex-wrap items-center gap-x-3 text-sm">
                <ServiceSellerAndRatings serviceData={service} />
                <Link
                  to={`/seller-profile/${seller?._id}`}
                  onClick={(e) => {
                    if (user) return;
                    e.preventDefault();
                    askLogin("see this seller's profile");
                  }}
                  className="font-bold text-brand-deep"
                >
                  View profile
                </Link>
              </div>
            </div>
          </div>

          {!isOwner && (
            <div className="action-bar lg:flex lg:gap-3">
              {likeButton}
              <button type="button" onClick={handleNavigateToChat} className="btn-primary h-12 flex-1 !text-base">
                <FiMessageCircle /> Chat with seller
              </button>
            </div>
          )}

          {service.description && (
            <section className="surface p-5">
              <h3 className="section-title mb-2">About this service</h3>
              <p className="whitespace-pre-line break-words leading-relaxed text-ink/80">{service.description}</p>
            </section>
          )}

          {contacts.length > 0 && (
            <section className="surface divide-y divide-line px-5">
              {contacts.map(([Icon, label, value]) => (
                <div key={label} className="flex items-center gap-3 py-3.5">
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-brand-soft text-brand-deep">
                    <Icon />
                  </span>
                  <div className="min-w-0">
                    <p className="text-xs text-muted">{label}</p>
                    <p className="break-all text-sm font-bold">{value}</p>
                  </div>
                </div>
              ))}
            </section>
          )}
        </div>
      </div>
    </div>
  );
};

export default ServiceDetailsPage;
