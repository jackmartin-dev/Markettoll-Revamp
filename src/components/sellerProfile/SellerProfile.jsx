import Hero from "../ui/Hero";
import React, { useContext, useEffect, useState } from "react";
import SellerProducts from "./SellerProducts";
import SellerServices from "./SellerServices";
import { useParams } from "react-router-dom";
import { FiFlag, FiLock } from "react-icons/fi";
import { IoIosStar } from "react-icons/io";
import { AuthContext } from "../../context/authContext";
import axios from "axios";
import { BASE_URL } from "../../api/api";
import Tabs from "../ui/Tabs";
import EmptyState from "../ui/EmptyState";
import { askLogin } from "../ui/loginPrompt";
import { toast } from "react-toastify";
import ReportSellerModal from "./ReportSellerModal";

const SellerProfile = () => {
  const [category, setCategory] = useState("Products");
  const [myProfile, setMyProfile] = useState(null);
  const { user } = useContext(AuthContext);
  const [, setLoading] = useState(false);
  const { sellerId } = useParams();
  const [openReportModal, setOpenReportModal] = useState(false);
  const [sellerReviews, setSellerReviwes] = useState(null);

  const fetchUserPrfile = async () => {
    const headers = user?.token
      ? { Authorization: `Bearer ${user?.token}` }
      : {};
    if (!user) return askLogin("see this seller's profile");
    setLoading(true);
    try {
      const res = await axios.get(`${BASE_URL}/users/profile/${sellerId}`, {
        headers: headers,
      });
      // console.log("seller profile >>", res?.data?.data);
      setMyProfile(res?.data?.data);
    } catch (error) {
      console.log(
        "err while fetching user profile >>>>",
        error?.response?.data
      );
      toast.error(error?.response?.data?.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  const fetchUserReviews = async () => {
    try {
      const res = await axios.get(
        `${BASE_URL}/users/seller-reviews/${sellerId}`,
        {
          headers: {
            Authorization: `Bearer ${user?.token}`,
          },
        }
      );
      // console.log("seller reviews >>>", res?.data);
      setSellerReviwes(res?.data?.data);
    } catch (error) {
      // console.log("error while fetch seller reviews >>>>", error);
      toast.error(error?.response?.data?.message || "Something went wrong.");
    }
  };

  useEffect(() => {
    fetchUserReviews();
    fetchUserPrfile();
  }, []);

  const totalReviews =
    myProfile?.avgProductRating?.oneStar +
    myProfile?.avgProductRating?.twoStar +
    myProfile?.avgProductRating?.threeStar +
    myProfile?.avgProductRating?.fourStar +
    myProfile?.avgProductRating?.fiveStar;

  const averageRating =
    totalReviews > 0
      ? (
          (1 * myProfile?.avgProductRating?.oneStar +
            2 * myProfile?.avgProductRating?.twoStar +
            3 * myProfile?.avgProductRating?.threeStar +
            4 * myProfile?.avgProductRating?.fourStar +
            5 * myProfile?.avgProductRating?.fiveStar) /
          totalReviews
        ).toFixed(1)
      : 0;

  const filledStars = Math.floor(averageRating);
  const halfStar = averageRating % 1 >= 0.5 ? 1 : 0;
  const emptyStars = 5 - filledStars - halfStar;

  if (!user) {
    return (
      <div className="shell py-10">
        <EmptyState icon={FiLock} title="Sign in to see this seller" text="Seller profiles, reviews and listings are visible to members.">
          <button type="button" className="btn-primary" onClick={() => askLogin("see this seller's profile")}>
            Sign in
          </button>
        </EmptyState>
      </div>
    );
  }

  return (
    <div className="flex flex-1 flex-col">
      <Hero title="Seller profile">
        <div className="mt-4 flex flex-col items-center gap-3 text-center lg:flex-row lg:gap-6 lg:text-left">
          {myProfile ? (
            <img
              src={myProfile.profileImage || "/seller-profile-img.png"}
              alt=""
              className="h-28 w-28 rounded-full border-4 border-white/80 bg-white object-cover shadow-float lg:h-32 lg:w-32"
            />
          ) : (
            <span className="shimmer h-28 w-28 rounded-full lg:h-32 lg:w-32" />
          )}
          <div className="min-w-0 lg:flex-1">
            {myProfile ? (
              <h2 className="break-words text-2xl font-black tracking-tight lg:text-3xl">{myProfile.name}</h2>
            ) : (
              <span className="shimmer block h-8 w-48 rounded-full" />
            )}
            <div className="mt-1 flex items-center justify-center gap-1 lg:justify-start">
              {Array.from({ length: 5 }, (_, i) => (
                <IoIosStar
                  key={i}
                  className={i < filledStars ? "text-lg text-amber-300" : i < filledStars + halfStar ? "text-lg text-amber-300/60" : "text-lg text-white/30"}
                />
              ))}
              <span className="ml-2 whitespace-nowrap text-sm text-white/80">{totalReviews || 0} reviews</span>
            </div>
          </div>
          <button type="button" onClick={() => setOpenReportModal(true)} className="btn border border-white/30 bg-white/15 text-white hover:bg-white hover:text-sale">
            <FiFlag /> Report
          </button>
        </div>
      </Hero>

      <div className="page-sheet">
        <div className="shell pb-16 pt-4 lg:pt-6">
          <Tabs
            label="Seller listings"
            value={category}
            onChange={setCategory}
            items={[
              { key: "Products", label: "Products" },
              { key: "Services", label: "Services" },
            ]}
          />
          <div key={category} className="enter">
            {category === "Services" ? <SellerServices /> : <SellerProducts />}
          </div>
        </div>
      </div>
      <ReportSellerModal openReportModal={openReportModal} setOpenReportModal={setOpenReportModal} sellerId={sellerId} />
    </div>
  );
};

export default SellerProfile;
