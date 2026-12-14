import React, { useContext, useState } from "react";
import { IoClose } from "react-icons/io5";
import { Link, useNavigate } from "react-router-dom";
import { MdOutlineKeyboardArrowRight, MdOutlineDiscount } from "react-icons/md";
import { FiPlus } from "react-icons/fi";
import { AuthContext } from "../../context/authContext";
import { toast } from "react-toastify";
import Overlay from "../ui/Overlay";

const WouldAddService = () => {
  const [showPopup, setShowPopup] = useState(false);

  const handleShowPopup = () => {
    setShowPopup(!showPopup);
  };
  return (
    <div className="w-full padding-x py-6 overflow-hidden">
      <div className="w-full flex flex-col items-center justify-center gap-6 bg-white border border-line shadow-card px-4 py-12 rounded-3xl">
        <h2 className="text-[36px] font-bold text-ink tracking-tight">
          Would you like to add Product or services?
        </h2>

        <img
          src="/would-add-service.png"
          alt="would-add-service"
          className="w-[183px] h-[183px]"
        />

        <button
          type="button"
          onClick={handleShowPopup}
          className="blue-bg text-white font-bold py-3 w-full rounded-full lg:w-[635px]"
        >
          Next
        </button>

        <Link to="/" className="text-sm font-bold blue-text">
          Skip
        </Link>
        <Popup showPopup={showPopup} handleShowPopup={handleShowPopup} />
      </div>
    </div>
  );
};

export default WouldAddService;

export const Popup = ({ showPopup, handleShowPopup }) => {
  const { userProfile } = useContext(AuthContext);
  console.log("userProfile   >>", userProfile);
  const navigate = useNavigate();

  const handleNavigateToAddProduct = () => {
    if (
      userProfile?.stripeConnectedAccount?.id == null ||
      userProfile?.stripeConnectedAccount?.id == undefined
    ) {
      toast.warn("Add Your Bank Account First");
      navigate("/settings/payment", {
        state: { from: "/add-service-or-product" },
      });
    } else {
      navigate("/add-product", { state: { from: "/add-service-or-product" } });
    }
  };
  const handleNavigateToAddService = () => {
    if (
      userProfile?.stripeConnectedAccount?.id == null ||
      userProfile?.stripeConnectedAccount?.id == undefined
    ) {
      toast.warn("Add Your Bank Account First");
      navigate("/settings/payment", {
        state: { from: "/add-service-or-product" },
      });
    } else {
      navigate("/add-service", { state: { from: "/add-service-or-product" } });
    }
  };
  const handleNavigateToManageDiscount = () => {
    if (
      userProfile?.stripeConnectedAccount?.id == null ||
      userProfile?.stripeConnectedAccount?.id == undefined
    ) {
      toast.warn("Add Your Bank Account First");
      navigate("/settings/payment", {
        state: { from: "/add-service-or-product" },
      });
    } else {
      navigate("/manage-discount", {
        state: { from: "/add-service-or-product" },
      });
    }
  };
  return (
    showPopup && (
      <Overlay className="w-full h-screen fixed z-50 bg-[rgba(0,0,0,0.5)] flex items-center justify-center overflow-hidden ">
        <div className="w-[90%] lg:w-[532px] h-auto py-10 relative rounded-3xl bg-white border border-line px-5 flex flex-col items-center justify-center gap-3">
          <button
            type="button"
            onClick={handleShowPopup}
            className="w-7 h-7 rounded-full bg-gray-100 flex items-center justify-center absolute top-5 p-1 right-5"
            aria-label="Close Popup"
          >
            <IoClose className="w-full h-full" />
          </button>
          <h3 className="text-[18px] font-bold text-ink tracking-tight mb-4">Select Type</h3>

          <button
            type="button"
            onClick={() => handleNavigateToAddProduct()}
            className="w-full md:w-[343px] h-[56px] rounded-full p-4 bg-canvas flex items-center justify-between"
          >
            <div className="flex items-center gap-2">
              <div className="w-[32px] h-[32px] blue-bg rounded-full flex items-center justify-center p-2">
                <FiPlus className="w-full h-full text-white" />
              </div>
              <span className="text-sm font-medium">Add Product</span>
            </div>
            <MdOutlineKeyboardArrowRight className="text-xl" />
          </button>
          <button
            type="button"
            onClick={() => handleNavigateToAddService()}
            className="w-full md:w-[343px] h-[56px] rounded-full p-4 bg-canvas flex items-center justify-between"
          >
            <div className="flex items-center gap-2">
              <div className="w-[32px] h-[32px] blue-bg rounded-full flex items-center justify-center p-2">
                <FiPlus className="w-full h-full text-white" />
              </div>
              <span className="text-sm font-medium">Add Service</span>
            </div>
            <MdOutlineKeyboardArrowRight className="text-xl" />
          </button>
          <button
            type="button"
            onClick={() => handleNavigateToManageDiscount()}
            className="w-full md:w-[343px] h-[56px] rounded-full p-4 bg-canvas flex items-center justify-between"
          >
            <div className="flex items-center gap-2">
              <div className="w-[32px] h-[32px] blue-bg rounded-full flex items-center justify-center p-2">
                <MdOutlineDiscount className="w-full h-full text-white" />
              </div>
              <span className="text-sm font-medium">Manage Discount On Product</span>
            </div>
            <MdOutlineKeyboardArrowRight className="text-xl" />
          </button>
        </div>
      </Overlay>
    )
  );
};
