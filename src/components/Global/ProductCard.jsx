import React, { useContext, useState } from "react";
import { FiHeart } from "react-icons/fi";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import { BASE_URL } from "../../api/api";
import { AuthContext } from "../../context/authContext";
import { toast } from "react-toastify";
import { FaHeart } from "react-icons/fa";
import { HiOutlineDotsVertical } from "react-icons/hi";
import ListingTile from "../ui/ListingTile";
import { askLogin } from "../ui/loginPrompt";
import { confirmAction, confirmUnsave } from "../ui/confirm";

const ProductCard = ({ product, fetchMyProducts }) => {
  // console.log("product >>>", product);
  const navigate = useNavigate();
  const { user, fetchUserProfile } = useContext(AuthContext);
  const [openDropdown, setOpenDropdown] = useState(false);
  const [saved, setSaved] = useState(Boolean(product?.isWishListed));
  const handleToggleDropdown = () => {
    setOpenDropdown(!openDropdown);
  };

  const handleNavigateToProductDetails = () => {
    navigate(`/products/${product?._id}`);
  };

  const handleAddToFavorite = async () => {
    // alert("Added favorite");
    if (user?.token) {
      try {
        const res = await axios.post(
          `${BASE_URL}/users/wishlist-product/${product?._id}`,
          {},
          {
            headers: {
              Authorization: `Bearer ${user?.token}`,
            },
          }
        );
        console.log("product added favorite >>>>>", res);
        if (res?.status == 201) {
          setSaved(true);
          fetchUserProfile();
          toast.success(res?.data?.message);
        }
      } catch (error) {
        console.log("product added favorite err >>>>>", error);
        toast.error(error?.response?.data?.message);
      }
    } else {
      askLogin("save this to your favourites");
    }
  };

  const handleRemoveFromFavorite = async () => {
    if (user?.token) {
      if (!(await confirmUnsave())) return;
      try {
        const res = await axios.delete(
          `${BASE_URL}/users/wishlist-product/${product?._id}`,
          {
            headers: {
              Authorization: `Bearer ${user?.token}`,
            },
          }
        );
        console.log("product removed from favorite >>>>>", res);
        if (res?.status == 200) {
          setSaved(false);
          fetchUserProfile();
          toast.success(res?.data?.message);
        }
      } catch (error) {
        console.log("product removed from favorite err >>>>>", error);
        toast.error(error?.response?.data?.message);
      }
    } else {
      askLogin("save this to your favourites");
    }
  };

  const deleteProduct = async () => {
    const sure = await confirmAction({
      title: "Delete post?",
      message: "This removes the listing. You can't undo it.",
    });
    if (!sure) return;
    try {
      const res = await axios.delete(`${BASE_URL}/users/product/${product?._id}`, {
        headers: { Authorization: `Bearer ${user?.token}` },
      });
      if (res?.status == 200) {
        toast.success(res?.data?.message);
        fetchMyProducts?.();
      }
    } catch (error) {
      toast.error(error?.response?.data?.message);
    }
  };

  const handleBoostProduct = async () => {
    navigate("/choose-package-to-boost-service", {
      state: {
        from: window.location.href,
        id: product?._id,
        type: "product",
      },
    });
  };
  

  const overlayButton =
    "glass absolute right-3 top-3 z-10 grid h-10 w-10 place-items-center rounded-full text-lg text-ink shadow-sm transition hover:scale-110 active:scale-95";

  const action =
    product?.seller === user?._id ? (
      <>
        <button
          type="button"
          onClick={handleToggleDropdown}
          aria-label="Manage listing"
          aria-expanded={openDropdown}
          className={overlayButton}
        >
          <HiOutlineDotsVertical />
        </button>
        {openDropdown && (
          <div className="absolute right-3 top-14 z-20 w-44 rounded-2xl border border-line bg-white p-1.5 shadow-float">
            <Link to={`/edit-product/${product?._id}`} className="menu-item">
              Edit
            </Link>
            {product?.boostPlan?.name === "No Plan" && (
              <button type="button" className="menu-item" onClick={handleBoostProduct}>
                Boost Post
              </button>
            )}
            <button
              type="button"
              className="menu-item !text-sale hover:!bg-red-50"
              onClick={deleteProduct}
            >
              Delete
            </button>
          </div>
        )}
      </>
    ) : (
      <button
        type="button"
        aria-label={saved ? "Remove from favourites" : "Add to favourites"}
        aria-pressed={saved}
        className={overlayButton}
        onClick={saved ? handleRemoveFromFavorite : handleAddToFavorite}
      >
        {saved ? <FaHeart className="text-sale" /> : <FiHeart />}
      </button>
    );

  return (
    <>
      <ListingTile
        product={product}
        onOpen={handleNavigateToProductDetails}
        action={action}
      />
    </>
  );
};

export default ProductCard;
