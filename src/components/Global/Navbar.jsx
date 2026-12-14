import CartIcon from "../ui/CartIcon";
import React, { useContext, useEffect, useRef, useState } from "react";
import { IoIosArrowDown } from "react-icons/io";
import {
  FiBell,
  FiHeart,
  FiMessageCircle,
  FiClock,
  FiAward,
  FiBox,
  FiCreditCard,
  FiLogOut,
  FiPackage,
  FiSettings,
  FiStar,
  FiUser,
  FiUsers,
} from "react-icons/fi";
import { IoClose, IoSearchOutline } from "react-icons/io5";
import { Link, useLocation, useNavigate } from "react-router-dom";
import NotificationsDropdown from "./NotificationsDropdown";
import { AuthContext } from "../../context/authContext";
import { SearchedProductContext } from "../../context/searchedProductContext";
import axios from "axios";
import { BASE_URL } from "../../api/api";
import { toast } from "react-toastify";
import MobileHeader from "./MobileHeader";
import { useLogout } from "../ui/useLogout";
import { CartProductContext } from "../../context/cartProductContext";
import { askLogin } from "../ui/loginPrompt";

const menuIcons = {
  "My Listings": FiBox,
  "My Wallet": FiCreditCard,
  Subscriptions: FiStar,
  "Order Tracking": FiPackage,
  Settings: FiSettings,
  "Become an Affiliate": FiUsers,
};

const Navbar = () => {
  const [showProfileDropdown, setShowProfileDropdown] = useState(false);
  const [openNotifications, setOpenNotifications] = useState(false);
  const loc = useLocation("");

  const navigate = useNavigate();
  const { user, userProfile, fetchUserProfile } = useContext(AuthContext);
  const { cartCount, setCartCount } = useContext(CartProductContext);
  const { searchQuery, setSearchQuery, searchResults, setSearchResults } =
    useContext(SearchedProductContext);
  const [notifications, setNotifications] = useState([]);
  const dropdownRef = useRef(null);
  const notificationsRef = useRef(null);
  const [searchHistory, setSearchHistory] = useState([]);

  const [isDropdownVisible, setIsDropdownVisible] = useState(false);

  const handleNavigate = (url, msg) => {
    if (user) {
      navigate(url);
    } else {
      askLogin(msg);
    }
  };
  const logout = useLogout();
  const handleLogout = async () => {
    if (await logout()) setShowProfileDropdown(false);
  };

  const handleShowProfileDropdown = () => {
    setShowProfileDropdown(!showProfileDropdown);
  };

  const handleOpenNotifications = () => {
    setOpenNotifications((prev) => !prev);
  };

  const fetchNotifications = async () => {
    try {
      const res = await axios.get(`${BASE_URL}/users/notifications?page=1`, {
        headers: {
          Authorization: `Bearer ${user?.token}`,
        },
      });
      // console.log("notifications >>>", res?.data?.data?.notifications);
      setNotifications(res?.data?.data?.notifications);
    } catch (error) {
      // console.log(
      //   "error while fetching notifications >>>",
      //   error?.response?.data
      // );
    }
  };

  const handleSearchProduct = async (e) => {
    e.preventDefault();
    if (!searchQuery) {
      navigate("/");
      return;
    }
    const queryParams = {
      name: searchQuery,
      category: "",
      subCategory: "",
      page: 1,
    };
    navigate(
      `/search-product?name=${searchQuery}&category=${queryParams?.category}&subCategory=${queryParams?.subCategory}&page=1`
    );
  };

  const fetchSearchedProductsHistory = async () => {
    try {
      const res = await axios.get(
        `${BASE_URL}/users/home-screen-searched-products-history`,
        {
          headers: {
            Authorization: `Bearer ${user?.token}`,
          },
        }
      );
      console.log("search history >>>", res?.data?.data);
      setSearchHistory(res?.data?.data?.keywords);
    } catch (error) {
      // console.log("err while fetching search history >>>", error);
    }
  };

  const handleSearchHistoryClick = (historyItem) => {
    setSearchQuery(historyItem);
    setIsDropdownVisible(false);
    const queryParams = {
      name: historyItem,
      category: "",
      subCategory: "",
      page: 1,
    };
    navigate(
      `/search-product?name=${historyItem}&category=${queryParams?.category}&subCategory=${queryParams?.subCategory}&page=1`
    );
  };

  useEffect(() => {
    fetchNotifications();
    fetchUserProfile();
    fetchSearchedProductsHistory();

    const handleClickOutside = (event) => {
      // Each ref wraps the trigger and its panel, so the trigger can toggle it.
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setShowProfileDropdown(false);
      }
      if (
        notificationsRef.current &&
        !notificationsRef.current.contains(event.target)
      ) {
        setOpenNotifications(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  useEffect(() => {
    const closeMenus = () => {
      setShowProfileDropdown(false);
      setOpenNotifications(false);
    };
    closeMenus();
    const onKey = (event) => event.key === "Escape" && closeMenus();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [loc.pathname]);

  const hiddenSearchRoutes = [
    "/login",
    "/sign-up",
    "/forgot-password",
    "/verify-otp",
    "/update-password",
    "/password-updated",
    "/add-phone-number",
    "/privacy-policy",
    "/terms-and-conditions",
    "/arbitration-agreement",
  ];
  const shouldHideSearch = hiddenSearchRoutes.includes(location.pathname);
  const isInfluencer = user?.role == "influencer";
  const isLoginPage = loc?.pathname == "/login";
  const isSignedIn = Boolean(user?.token) && !isLoginPage;

  const suggestions = (searchHistory || []).filter((item) =>
    item.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const visionUrl =
    "https://form.jotform.com/officeugeai/markettoll-concept-challenge-2026";
  const liveUrl = user
    ? `https://markettoll-live.vercel.app?token=${encodeURIComponent(
        JSON.stringify(user)
      )}`
    : `https://markettoll-live.vercel.app?token=${userProfile?.token || ""}`;

  const accountLinks = isInfluencer
    ? [
        { to: "/account/peronal-info", label: "Personal Information" },
        { to: "/account/my-wallet", label: "My Wallet" },
      ]
    : [
        { to: "/account/peronal-info", label: "Personal Information" },
        { to: "/account/my-listings", label: "My Listings" },
        { to: "/account/my-wallet", label: "My Wallet" },
        { to: "/account/subscriptions", label: "Subscriptions" },
        { to: "/order-history", label: "Order Tracking" },
        { to: "/settings", label: "Settings" },
        {
          to: "/sign-up",
          label: "Become an Affiliate",
          state: { role: "influencer" },
        },
      ];

  const iconButton =
    "relative grid h-10 w-10 shrink-0 place-items-center rounded-full border border-white/20 bg-white/10 text-lg text-white transition hover:bg-white hover:text-brand-deep";
  const ghostLink =
    "shrink-0 whitespace-nowrap rounded-full px-3 py-2 text-sm font-bold text-white transition hover:bg-white/15";
  const solidLink =
    "shrink-0 whitespace-nowrap rounded-full bg-white px-5 py-2.5 text-sm font-bold text-brand-deep shadow-sm transition hover:bg-brand-soft";

  const liveLink = (
    <a
      href={liveUrl}
      target="_blank"
      rel="noreferrer"
      className="flex shrink-0 items-center gap-2 whitespace-nowrap rounded-full bg-white px-3 py-1.5 text-xs font-bold text-sale shadow-sm transition hover:bg-red-50 sm:px-4 sm:py-2 sm:text-sm"
    >
      <span className="relative flex h-2 w-2">
        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-red-400 opacity-75 motion-reduce:animate-none"></span>
        <span className="relative inline-flex h-2 w-2 rounded-full bg-sale"></span>
      </span>
      <span className="hidden sm:inline">Markettoll</span>Live
    </a>
  );

  return (
    <>
      <header className="sticky top-0 z-40 hidden lg:block">
        {/* The blur sits on its own layer so it never traps fixed descendants. */}
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10 border-b border-white/15 bg-gradient-to-r from-brand-deep via-[#0066CB] to-brand shadow-[0_10px_30px_-18px_rgba(0,36,104,0.9)] supports-[backdrop-filter]:from-brand-deep/90 supports-[backdrop-filter]:via-[#0066CB]/90 supports-[backdrop-filter]:to-brand/90 supports-[backdrop-filter]:backdrop-blur-xl"
        />
        <nav className="shell flex h-[68px] items-center gap-3 lg:h-20 lg:gap-6">
          <Link to="/" className="shrink-0" aria-label="Markettoll home">
            <img
              src="/logo-white.png"
              alt="Markettoll"
              className="h-[46px] w-[60px] object-contain lg:h-[58px] lg:w-[76px]"
            />
          </Link>

          <div className="hidden min-w-0 flex-1 lg:block">
            {!shouldHideSearch && (
              <div className="relative max-w-2xl">
                <form
                  onSubmit={handleSearchProduct}
                  role="search"
                  className="flex h-12 items-center gap-2 rounded-full bg-white pl-5 pr-1.5 shadow-[0_8px_24px_-12px_rgba(0,20,80,0.55)] focus-within:ring-4 focus-within:ring-white/35"
                >
                  <input
                    type="text"
                    placeholder="Search products and services"
                    aria-label="Search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    onFocus={() => setIsDropdownVisible(true)}
                    onBlur={() =>
                      setTimeout(() => setIsDropdownVisible(false), 200)
                    }
                    className="h-full min-w-0 flex-1 bg-transparent text-sm text-ink outline-none placeholder:text-muted"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      aria-label="Clear search"
                      onClick={() => {
                        setSearchQuery("");
                        navigate("/");
                      }}
                      className="grid h-9 w-9 shrink-0 place-items-center rounded-full text-xl text-muted hover:bg-canvas"
                    >
                      <IoClose />
                    </button>
                  )}
                  <button
                    type="submit"
                    aria-label="Submit search"
                    className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-gradient-to-br from-brand to-brand-deep text-lg text-white"
                  >
                    <IoSearchOutline />
                  </button>
                </form>
                {isDropdownVisible && (searchQuery || searchHistory?.length > 0) && (
                  <div className="absolute left-0 right-0 top-14 z-10 rounded-3xl border border-line bg-white p-2 text-ink shadow-float">
                    {suggestions.length > 0 ? (
                      <ul className="max-h-[260px] overflow-y-auto">
                        {suggestions.map((historyItem, index) => (
                          <li key={index}>
                            <button
                              type="button"
                              className="menu-item"
                              onClick={() => handleSearchHistoryClick(historyItem)}
                            >
                              <FiClock className="shrink-0 text-muted" />
                              <span className="truncate">{historyItem}</span>
                            </button>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p role="status" className="px-4 py-5 text-center text-sm">
                        <span className="block font-bold">No suggestions found</span>
                        <span className="block break-words text-muted">
                          Press Enter to search for “{searchQuery}”.
                        </span>
                      </p>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>

          <div className="ml-auto flex min-w-0 items-center justify-end gap-1.5 sm:gap-2">
            {!isLoginPage && (
              <a
                href={visionUrl}
                target="_blank"
                rel="noreferrer"
                className={`${ghostLink} ${
                  isSignedIn ? "hidden xl:block" : "hidden lg:block"
                }`}
              >
                Markettoll Vision
              </a>
            )}
            {!isLoginPage && !(isSignedIn && isInfluencer) && liveLink}

            {!isInfluencer && !isLoginPage && (
              <div
                className={`items-center gap-1.5 sm:gap-2 ${
                  isSignedIn ? "flex" : "flex lg:hidden"
                }`}
              >
                <button
                  type="button"
                  aria-label="Messages"
                  onClick={() => handleNavigate("/chats", "chat with sellers")}
                  className={`${iconButton} hidden sm:grid`}
                >
                  <FiMessageCircle />
                </button>
                <button
                  type="button"
                  aria-label="Favourites"
                  onClick={() =>
                    handleNavigate("/favourites", "see your favourites")
                  }
                  className={`${iconButton} hidden sm:grid`}
                >
                  <FiHeart />
                </button>
                <div ref={notificationsRef} className="sm:relative">
                  <button
                    type="button"
                    aria-label="Notifications"
                    aria-expanded={openNotifications}
                    onClick={handleOpenNotifications}
                    className={iconButton}
                  >
                    <FiBell />
                  </button>
                  <NotificationsDropdown
                    openNotifications={openNotifications}
                    notifications={notifications}
                  />
                </div>
                <button
                  type="button"
                  aria-label="Cart"
                  data-cart-target
                  onClick={() => handleNavigate("/cart", "use the cart")}
                  className={iconButton}
                >
                  <CartIcon count={user ? cartCount : 0} ring="ring-brand-deep" />
                </button>
              </div>
            )}

            {isSignedIn ? (
              <>
                <div ref={dropdownRef} className="relative hidden lg:block">
                  <button
                    type="button"
                    aria-expanded={showProfileDropdown}
                    onClick={handleShowProfileDropdown}
                    className="flex items-center gap-2 rounded-full border border-white/20 bg-white/10 py-1 pl-1 pr-3 text-white transition hover:bg-white/20"
                  >
                    <img
                      src={
                        userProfile?.profileImage
                          ? userProfile?.profileImage
                          : "/upload-profile-image-icon.png"
                      }
                      alt=""
                      className="h-8 w-8 rounded-full bg-white object-cover"
                    />
                    <span className="hidden max-w-[120px] truncate text-sm font-bold 2xl:block">
                      {userProfile?.name}
                    </span>
                    <IoIosArrowDown
                      className={`transition-transform ${
                        showProfileDropdown ? "rotate-180" : ""
                      }`}
                    />
                  </button>
                  <div
                    className={`absolute right-0 top-[52px] w-72 origin-top-right overflow-hidden rounded-3xl border border-white/70 bg-white/95 text-ink shadow-float backdrop-blur-xl transition-all duration-300 ease-[cubic-bezier(0.3,0.8,0.25,1)] ${
                      showProfileDropdown
                        ? "visible translate-y-0 scale-100 opacity-100"
                        : "invisible -translate-y-2 scale-95 opacity-0"
                    }`}
                  >
                    <Link
                      to="/account/peronal-info"
                      onClick={() => setShowProfileDropdown(false)}
                      className="flex items-center gap-3 bg-gradient-to-br from-brand to-brand-deep p-4 text-white"
                    >
                      <img
                        src={userProfile?.profileImage || "/upload-profile-image-icon.png"}
                        alt=""
                        className="h-12 w-12 rounded-full border-2 border-white/60 bg-white object-cover"
                      />
                      <span className="min-w-0">
                        <span className="block truncate font-bold">{userProfile?.name}</span>
                        <span className="block text-xs text-white/80">View profile</span>
                      </span>
                    </Link>
                    <ul className="p-2">
                      {accountLinks.slice(1).map((link) => {
                        const Icon = menuIcons[link.label] || FiUser;
                        return (
                          <li key={link.label}>
                            <Link
                              to={link.to}
                              state={link.state}
                              onClick={() => setShowProfileDropdown(false)}
                              className="menu-item !rounded-full"
                            >
                              <Icon className="text-lg text-brand-deep" />
                              {link.label}
                            </Link>
                          </li>
                        );
                      })}
                      <li className="xl:hidden">
                        <a href={visionUrl} target="_blank" rel="noreferrer" className="menu-item !rounded-full">
                          <FiAward className="text-lg text-brand-deep" />
                          Markettoll Vision
                        </a>
                      </li>
                      <li className="mt-2 border-t border-line pt-2">
                        <button
                          type="button"
                          onClick={handleLogout}
                          className="menu-item !rounded-full !text-sale hover:!bg-red-50"
                        >
                          <FiLogOut className="text-lg" />
                          Log out
                        </button>
                      </li>
                    </ul>
                  </div>
                </div>
              </>
            ) : isLoginPage ? (
              <Link
                to="/sign-up"
                state={{ role: "influencer" }}
                className={solidLink}
              >
                Become an Affiliate
              </Link>
            ) : (
              <Link to="/login" className={solidLink}>
                Login
              </Link>
            )}
          </div>
        </nav>
      </header>

      <MobileHeader
        searchHistory={suggestions}
        onSearch={handleSearchProduct}
        onPickHistory={handleSearchHistoryClick}
        notifications={notifications}
        onCart={() => handleNavigate("/cart", "use the cart")}
        cartCount={user ? cartCount : 0}
        liveUrl={liveUrl}
      />
    </>
  );
};

export default Navbar;
