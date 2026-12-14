import React, { useContext, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import ProductCard from "../Global/ProductCard";
import { IoClose } from "react-icons/io5";
import { MdOutlineKeyboardArrowRight, MdOutlineDiscount } from "react-icons/md";
import { FiPlus } from "react-icons/fi";
import { AuthContext } from "../../context/authContext";
import MyServicesList from "./MyServicesList";
import MyProductsList from "./MyProductsList";
import Overlay from "../ui/Overlay";
import Tabs from "../ui/Tabs";
import Select from "../ui/Select";

const MyProductsAndServices = () => {
  const [showPopup, setShowPopup] = useState(false);
  const [state, setState] = useState(false);
  const location = useLocation();
  const statusForHome = location?.state?.postType;
  const [postType, setPostType] = useState(statusForHome || "post");

  const handleShowPopup = () => {
    setShowPopup(!showPopup);
  };

  return (
    <div className="w-full">
      <SellPopup showPopup={showPopup} handleShowPopup={handleShowPopup} />
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Tabs
          label="Listing type"
          value={state ? "services" : "products"}
          onChange={(key) => setState(key === "services")}
          items={[
            { key: "products", label: "Products" },
            { key: "services", label: "Services" },
          ]}
        />
        <div className="flex items-center gap-2">
          <Select
            className="!w-40"
            aria-label="Show"
            value={postType}
            onChange={(e) => setPostType(e.target.value)}
          >
            <option value="post">Posts</option>
            <option value="boosted">Boosted</option>
          </Select>
          <button type="button" onClick={handleShowPopup} className="btn-primary">
            <FiPlus /> Sell
          </button>
        </div>
      </div>
      {state ? (
        <MyServicesList postType={postType} />
      ) : (
        <MyProductsList postType={postType} />
      )}
    </div>
  );
};

export default MyProductsAndServices;

const SellPopup = ({ showPopup, handleShowPopup }) => {
  return (
    showPopup && (
      <Overlay className="w-full h-screen fixed z-50 inset-0 bg-[rgba(0,0,0,0.5)] flex items-center justify-center overflow-hidden">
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

          <Link
            to="/add-product"
            className="w-full md:w-[343px] h-[56px] rounded-full p-4 bg-canvas flex items-center justify-between"
          >
            <div className="flex items-center gap-2">
              <div className="w-[32px] h-[32px] blue-bg rounded-full flex items-center justify-center p-2">
                <FiPlus className="w-full h-full text-white" />
              </div>
              <span className="text-sm font-medium">Add Product</span>
            </div>
            <MdOutlineKeyboardArrowRight className="text-xl" />
          </Link>
          <Link
            to="/add-service"
            className="w-full md:w-[343px] h-[56px] rounded-full p-4 bg-canvas flex items-center justify-between"
          >
            <div className="flex items-center gap-2">
              <div className="w-[32px] h-[32px] blue-bg rounded-full flex items-center justify-center p-2">
                <FiPlus className="w-full h-full text-white" />
              </div>
              <span className="text-sm font-medium">Add Service</span>
            </div>
            <MdOutlineKeyboardArrowRight className="text-xl" />
          </Link>
          <Link
            to="/manage-discount"
            className="w-full md:w-[343px] h-[56px] rounded-full p-4 bg-canvas flex items-center justify-between"
          >
            <div className="flex items-center gap-2">
              <div className="w-[32px] h-[32px] blue-bg rounded-full flex items-center justify-center p-2">
                <MdOutlineDiscount className="w-full h-full text-white" />
              </div>
              <span className="text-sm font-medium">Manage Discount On Product</span>
            </div>
            <MdOutlineKeyboardArrowRight className="text-xl" />
          </Link>
        </div>
      </Overlay>
    )
  );
};
