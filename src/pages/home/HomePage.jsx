import React, { useContext, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { FiPlus } from "react-icons/fi";
import ProductList from "../../components/Home/ProductList";
import { MdOutlineKeyboardArrowRight, MdOutlineDiscount } from "react-icons/md";
import Modal from "../../components/ui/Modal";
import { AuthContext } from "../../context/authContext";
import axios from "axios";
import { BASE_URL } from "../../api/api";
import { toast } from "react-toastify";
import { CartProductContext } from "../../context/cartProductContext";
import BoostedProducts from "../../components/Home/BoostedProductsCard";
import { askLogin } from "../../components/ui/loginPrompt";

const HomePage = () => {
  const [openModal, setOpenModal] = useState(false);
  const { userProfile, setUserProfile, setVerificationStatus } =
    useContext(AuthContext);
  const userCookie = localStorage.getItem("user");
  const user2 = userCookie ? JSON.parse(userCookie) : null;
  const { setData } = useContext(CartProductContext);
  const navigate = useNavigate("");

  useEffect(() => {
    setVerificationStatus({
      email: false,
      phone: false,
    });
  }, []);

  const fetchUserProfile = async () => {
    if (user2?.token) {
      try {
        const res = await axios.get(`${BASE_URL}/users/profile`, {
          headers: {
            Authorization: `Bearer ${user2.token}`,
          },
        });
        setUserProfile(res?.data?.data);
        console.log(res?.data, " ");
      } catch (error) {
        console.error("Error fetching user profile:", error);
      }
    }
  };

  useEffect(() => {
    if (user2?.role == "influencer") {
      navigate("/affiliate");
    }
    // setData({ deliveryAddress: "" });
    fetchUserProfile();
  }, []);

  const handleOpenModal = () => {
    setOpenModal(!openModal);
  };

  const firstName = userProfile?.name?.trim().split(" ")[0];
  const sellBanner = (
    <div className="relative flex flex-wrap items-center justify-between gap-5 overflow-hidden rounded-3xl bg-gradient-to-r from-brand-night via-brand-deep to-brand px-8 py-8 text-white">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 right-40 h-64 w-64 rounded-full bg-white/15 blur-2xl"
      />
      <div className="relative">
        <h2 className="text-2xl font-black tracking-tight lg:text-3xl">
          Got something to sell?
        </h2>
        <p className="mt-1 max-w-xl text-sm text-white/80">
          List a product or offer a service, and choose pickup or delivery.
        </p>
      </div>
      <button
        type="button"
        onClick={handleOpenModal}
        className="btn relative bg-white !px-7 !py-3 !text-base text-brand-deep hover:bg-brand-soft"
      >
        <FiPlus className="text-lg" /> Start selling
      </button>
    </div>
  );

  return (
    <div className="relative">
      <div aria-hidden="true" className="grid-bg" />
    <div className="shell relative py-3 lg:py-6">
      <div className="mb-5 flex flex-wrap items-end justify-between gap-4 max-lg:hidden">
        <div>
          <h1 className="text-3xl font-black tracking-tight text-ink lg:text-4xl">
            {firstName ? `Welcome back, ${firstName}` : "Find your next great deal"}
          </h1>
          <p className="mt-1 text-sm text-muted lg:text-base">
            Shop products, book services and find jobs from people near you.
          </p>
        </div>
        <button
          type="button"
          onClick={handleOpenModal}
          className="btn-primary !px-7 !py-3 !text-base"
        >
          <FiPlus className="text-lg" /> Sell
        </button>
      </div>
      <Popup openModal={openModal} onclick={handleOpenModal} />
      <ProductList featured={<BoostedProducts />} promo={sellBanner} />
      <p className="mt-10 flex flex-wrap justify-center gap-x-4 gap-y-1 text-xs text-muted lg:hidden">
        <Link to="/terms-and-conditions">Terms</Link>
        <Link to="/privacy-policy">Privacy</Link>
        <Link to="/arbitration-agreement">Arbitration</Link>
        <Link to="/sign-up" state={{ role: "influencer" }}>
          Become an affiliate
        </Link>
      </p>
    </div>
    </div>
  );
};

export default HomePage;

const Popup = ({ openModal, onclick }) => {
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleNavigate = (url, title) => {
    if (!user) {
      askLogin(`add ${title.toLowerCase()}`);
      onclick();
      return;
    }
    navigate(url, { state: { from: "/" } });
  };
  const options = [
    {
      url: "/add-product",
      title: "product",
      label: "Add a product",
      hint: "Sell an item with delivery or pickup",
      Icon: FiPlus,
    },
    {
      url: "/add-service",
      title: "service",
      label: "Add a service",
      hint: "Offer your skills to buyers",
      Icon: FiPlus,
    },
    {
      url: "/manage-discount",
      title: "discount",
      label: "Manage discounts",
      hint: "Set offers on your products",
      Icon: MdOutlineDiscount,
    },
  ];

  return (
    <Modal open={openModal} onClose={onclick} title="What do you want to do?">
      <div className="flex flex-col gap-3">
        {options.map(({ url, title, label, hint, Icon }) => (
          <button
            key={url}
            type="button"
            onClick={() => handleNavigate(url, title)}
            className="group flex items-center gap-4 rounded-3xl border border-line p-4 text-left transition hover:border-brand hover:bg-brand-soft"
          >
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-gradient-to-br from-brand to-brand-deep text-xl text-white">
              <Icon />
            </span>
            <span className="flex-1">
              <span className="block text-sm font-bold">{label}</span>
              <span className="block text-xs text-muted">{hint}</span>
            </span>
            <MdOutlineKeyboardArrowRight className="text-xl text-muted group-hover:text-brand-deep" />
          </button>
        ))}
      </div>
    </Modal>
  );
};
