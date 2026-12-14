import { flyToCart, startOf } from "../ui/flyToCart";
import CoverBar from "../ui/CoverBar";
import BackButton from "../ui/BackButton";
import React, { useContext, useEffect, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { FaHeart, FaMinus, FaPlus } from "react-icons/fa6";
import ProductReviewsList from "./ProductReviewsList";
import ChooseDeliveryModal from "./ChooseDeliveryModal";
import { FiChevronRight, FiHeart, FiMapPin, FiPackage, FiTruck } from "react-icons/fi";
import { IoIosStar } from "react-icons/io";
import ProductGallery from "./ProductGallery";
import RelatedProducts from "./RelatedProducts";
import SectionNav from "./SectionNav";
import { money, ratingOf } from "../ui/listing";
import axios from "axios";
import { BASE_URL } from "../../api/api";
import { AuthContext } from "../../context/authContext";
import { toast } from "react-toastify";
import ProductSeller from "./ProductSeller";
import { HiOutlineDotsVertical } from "react-icons/hi";
import { Airplane } from "../../assets/export";
import { CartProductContext } from "../../context/cartProductContext";
import { DetailSkeleton } from "../ui/Skeletons";
import ButtonLoader from "../Global/ButtonLoader";
import { askLogin } from "../ui/loginPrompt";
import { confirmUnsave } from "../ui/confirm";

const ProductDetails = () => {
  const [product, setProduct] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [showPopup, setShowPopup] = useState(false);
  const [addToCart, setAddToCart] = useState(false);
  const { fetchCartProducts } = useContext(CartProductContext);
  const { productId } = useParams();
  const { user, userProfile, fetchUserProfile } = useContext(AuthContext);
  const [fulfillmentMethod, setFulfillmentMethod] = useState({
    selfPickup: null,
    delivery: null,
  });
  const navigate = useNavigate();
  const [openDropdown, setOpenDropdown] = useState(false);
  const [notFound, setNotFound] = useState(false);
  const [loading, setLoading] = useState(false);
  const [incrementingQty, setIncrementingQty] = useState(false);
  const [decrementingQty, setDecrementingQty] = useState(false);
  const [addingToCart, setAddingToCart] = useState(false);

  const buyRef = useRef(null);
  const [showBuyBar, setShowBuyBar] = useState(false);

  const handleToggleDropdown = () => {
    setOpenDropdown(!openDropdown);
  };

  const handleShowPopup = () => {
    if (!user) {
      askLogin("buy this item");
      return;
    }
    setShowPopup(!showPopup);
  };

  const photoRef = useRef(null);

  const handleAddToCart = async (method) => {
    if (!user) {
      askLogin("add this to your cart");
      return;
    }

    setFulfillmentMethod(method);
    try {
      const res = await axios.post(
        `${BASE_URL}/users/cart-product/${productId}`,
        {
          fulfillmentMethod: method,
        },
        {
          headers: {
            Authorization: `Bearer ${user?.token}`,
          },
        }
      );
      console.log("add to cart res >>>>>>", res);
      if (res.status == 201) {
        setAddToCart(true);
      }
      handleShowPopup();
      // Let the dialog leave, then send the photo to the cart and update its count.
      requestAnimationFrame(() => {
        const cover = product?.images?.find((image) => image.displayImage) || product?.images?.[0];
        flyToCart(cover?.url, startOf(photoRef.current)).then(fetchCartProducts);
      });
    } catch (error) {
      console.log("add to cart errr >>>>>", error);
      toast.error(error?.response?.data?.message);
      handleShowPopup();
    }
  };

  // `quiet` refreshes in place, without swapping the page for placeholders.
  const handleFetchProduct = async ({ quiet } = {}) => {
    try {
      if (!quiet) setLoading(true);
      if (user?.token) {
        const res = await axios.get(`${BASE_URL}/users/product/${productId}`, {
          headers: {
            Authorization: `Bearer ${user?.token}`,
          },
        });
        setProduct(res?.data?.data);
      } else {
        const res = await axios.get(`${BASE_URL}/users/product/${productId}`);
        setProduct(res?.data?.data);
      }
    } catch (error) {
      if (error?.status === 404) {
        toast.error(error?.response?.data?.message);
        setNotFound(true);
      }
      console.log("product err >>>", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    handleFetchProduct();
  }, []);

  // Offer a pinned buy button once the main one has scrolled off the top.
  useEffect(() => {
    const target = buyRef.current;
    if (!target) return;
    const observer = new IntersectionObserver(([entry]) =>
      setShowBuyBar(!entry.isIntersecting && entry.boundingClientRect.top < 0)
    );
    observer.observe(target);
    return () => observer.disconnect();
  }, [product, loading]);

  const handleIncrementQuantity = async (type) => {
    if (!user) {
      askLogin("change the quantity");
      return;
    }
    if (quantity === product?.quantity) {
      toast.error("No more quantity available");
      return;
    }
    const endpoint =
      type === "increment"
        ? `${BASE_URL}/users/cart-product-increment-by-one/${productId}`
        : `${BASE_URL}/users/cart-product-decrement-by-one/${productId}`;
    if (type === "increment") {
      setIncrementingQty(true);
    } else {
      setDecrementingQty(true);
    }
    try {
      const res = await axios.put(
        endpoint,
        {},
        {
          headers: {
            Authorization: `Bearer ${user?.token}`,
          },
        }
      );
      // console.log("increment by one res >>>>>>", res);
      if (res.status == 200) {
        setQuantity(res?.data?.data?.quantity);
      }
    } catch (error) {
      // console.log("decrement by one err >>>>>>", error);
      toast.error(error?.response?.data?.message);
    } finally {
      if (type === "increment") {
        setIncrementingQty(false);
      } else {
        setDecrementingQty(false);
      }
    }
  };

  const handleAddToFavorite = async () => {
    // alert("Added favorite");
    if (!user) {
      askLogin("save this to your favourites");
      return;
    }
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
        // console.log("product added favorite >>>>>", res);
        if (res?.status == 201) {
          toast.success(res?.data?.message);
          fetchUserProfile();
          handleFetchProduct({ quiet: true });
        }
      } catch (error) {
        // console.log("product added favorite err >>>>>", error);
        // if (error?.status === 409) {
        toast.error(error?.response?.data?.message);
        // }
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
        // console.log("product removed from favorite >>>>>", res);
        if (res?.status == 200) {
          fetchUserProfile();
          handleFetchProduct({ quiet: true });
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

  const handleBoostProduct = async () => {
    navigate("/choose-package-to-boost-service", {
      state: {
        from: window.location.href,
        id: product?._id,
        type: "product",
      },
    });
  };
  if (loading) {
    return (
      <div className="shell py-6">
        <DetailSkeleton />
      </div>
    );
  }

  if (notFound) {
    return (
      <div className="grid min-h-[50vh] place-items-center p-10 text-center">
        <div>
          <h2 className="text-xl font-bold">This product isn’t available.</h2>
          <Link to="/" className="btn-primary mt-5">
            Browse products
          </Link>
        </div>
      </div>
    );
  }
  const isBoosted =
    product?.boostPlan?.name !== "No Plan" &&
    product?.boostPlan?.expiresAt &&
    new Date(product?.boostPlan?.expiresAt) > new Date();
  const createdAt = product?.boostPlan?.purchasedAt;
  const expiresAt = product?.boostPlan?.expiresAt;

  const start = new Date(createdAt);
  const end = new Date(expiresAt);

  const diffMs = end - start;
  const diffDays = Math.ceil(diffMs / (1000 * 60 * 60 * 24));

  const isOwner = product?.seller === userProfile?._id;
  const inStock = Number(product?.quantity ?? 0) > 0;
  const soldOut = product?.quantity == 0;
  const hasDiscount = Boolean(product?.pricing?.discount);
  const updatingQty = incrementingQty || decrementingQty;
  const { count: reviewCount, average } = ratingOf(product?.avgRating);
  const finalPrice = product?.pricing?.discountedPrice ?? product?.price;
  const discountLabel =
    product?.pricing?.discount?.type?.toUpperCase() === "PERCENTAGE"
      ? `${product?.pricing?.discount?.value}% off`
      : `$${product?.pricing?.discountAmount || product?.pricing?.discount?.value} off`;
  const place = [product?.city, product?.state]
    .filter((part) => part && !/^select /i.test(part))
    .join(", ");
  const categoryLink = `/home/categories/${encodeURIComponent(product?.category ?? "")}`;

  const fulfilment = [
    product?.fulfillmentMethod?.delivery && {
      Icon: FiTruck,
      title: "Delivery available",
      text: "Choose delivery when you add it to your cart",
    },
    product?.fulfillmentMethod?.selfPickup && {
      Icon: FiPackage,
      title: "Self pickup available",
      text: "Collect it from the seller",
    },
    place && { Icon: FiMapPin, title: place, text: "Where this item is listed" },
  ].filter(Boolean);

  const specs = [
    ["Category", product?.category],
    ["Sub category", product?.subCategory],
    ["City", product?.city],
    ["State", product?.state],
    ["Available", `${product?.quantity ?? 0} units`],
    ["Sold", `${product?.quantitySold ?? 0} units`],
  ];

  const stepper =
    "grid h-full w-11 place-items-center text-brand-deep transition hover:bg-brand-soft disabled:cursor-not-allowed disabled:opacity-40";
  const primary =
    "btn-primary h-14 flex-1 !text-base";

  const wishButton = !isOwner && (
    <button
      type="button"
      aria-label={product?.isWishListed ? "Remove from favourites" : "Add to favourites"}
      aria-pressed={Boolean(product?.isWishListed)}
      className="grid h-14 w-14 shrink-0 place-items-center rounded-full border border-line text-xl transition hover:border-ink"
      onClick={() =>
        product?.isWishListed ? handleRemoveFromFavorite() : handleAddToFavorite()
      }
    >
      {product?.isWishListed ? <FaHeart className="text-sale" /> : <FiHeart />}
    </button>
  );

  const buyButton = addToCart ? (
    <Link to="/cart" className={primary}>
      View cart
    </Link>
  ) : (
    <button type="button" disabled={soldOut} onClick={handleShowPopup} className={primary}>
      {soldOut ? "Out of stock" : "Add to cart"}
    </button>
  );

  return (
    <div className="w-full">
      <CoverBar />
      <div data-recede className="hero text-white max-lg:hidden">
        <div className="shell flex items-center gap-4 pb-14 pt-6">
          <BackButton className="!border-white/30 !bg-white/15 !text-white !shadow-none hover:!bg-white hover:!text-brand-deep" />
      <nav aria-label="Breadcrumb" className="flex min-w-0 flex-wrap items-center gap-1.5 text-sm text-white/75">
        <Link to="/" className="hover:text-white">Home</Link>
        <FiChevronRight />
        <Link to={categoryLink} className="hover:text-white">{product?.category}</Link>
        {product?.subCategory && (
          <>
            <FiChevronRight />
            <Link
              to={`${categoryLink}?subCategory=${encodeURIComponent(product.subCategory)}`}
              className="hover:text-white"
            >
              {product.subCategory}
            </Link>
          </>
        )}
        <FiChevronRight />
        <span className="max-w-[36ch] truncate font-bold text-white">{product?.name}</span>
      </nav>
        </div>
      </div>
      <div className="page-sheet !bg-white max-lg:!mt-0 max-lg:!rounded-none max-lg:!pt-0">
      <div className="shell lg:pb-6 lg:pt-8">

      <div className="grid items-start gap-5 max-lg:block lg:grid-cols-[1.2fr_1fr] lg:gap-10 xl:gap-16">
        <div ref={photoRef} data-recede className="recede-media relative min-w-0 max-lg:sticky max-lg:top-0 max-lg:-mx-4 lg:sticky lg:top-28">
          <ProductGallery images={product?.images} name={product?.name} cover />
        </div>

        <div className="min-w-0 max-lg:relative max-lg:-mx-4 max-lg:shadow-[0_-10px_30px_-12px_rgba(0,20,70,0.35)] max-lg:-mt-11 max-lg:rounded-t-[28px] max-lg:bg-white max-lg:px-4 max-lg:pt-5">
          {isBoosted && (
            <p className="mb-4 flex flex-wrap items-center gap-2 border-l-4 border-brand bg-brand-soft px-3 py-2 text-sm font-bold text-brand-deep">
              <img src={Airplane} className="h-4 w-4" alt="" />
              Boosted until {new Date(product.boostPlan.expiresAt).toLocaleDateString()}
              <span className="ml-auto font-medium">
                {diffDays} {diffDays === 1 ? "day" : "days"} left
              </span>
            </p>
          )}

          <div className="flex items-start justify-between gap-4">
            <h1 className="min-w-0 text-2xl font-bold leading-tight tracking-tight [overflow-wrap:anywhere] lg:text-[34px]">
              {product?.name}
            </h1>
            {isOwner && (
              <div className="relative">
                <button
                  type="button"
                  onClick={handleToggleDropdown}
                  aria-label="Manage listing"
                  aria-expanded={openDropdown}
                  className="grid h-10 w-10 place-items-center rounded-full border border-line text-xl"
                >
                  <HiOutlineDotsVertical />
                </button>
                {openDropdown && (
                  <div className="absolute right-0 top-12 z-20 w-44 rounded-2xl border border-line bg-white p-1.5 shadow-float">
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
                      onClick={() => handletoggleDeleteModal(product._id)}
                    >
                      Delete
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>

          <p className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-1 text-sm text-muted">
            <a href="#reviews" className="flex items-center gap-1 hover:text-brand-deep">
              <IoIosStar className={reviewCount ? "text-amber-400" : "text-slate-300"} />
              {reviewCount ? (
                <>
                  <b className="text-ink">{average.toFixed(1)}</b>
                  <span className="underline">
                    {reviewCount} {reviewCount === 1 ? "review" : "reviews"}
                  </span>
                </>
              ) : (
                "No reviews yet"
              )}
            </a>
            {product?.quantitySold > 0 && <span>{product.quantitySold} sold</span>}
          </p>

          <div className="mt-6 flex flex-wrap items-end gap-3 border-t border-line pt-6">
            <p className={`text-4xl font-black lg:text-[44px] leading-none tracking-tight ${hasDiscount ? "text-sale" : "text-ink"}`}>
              ${money(finalPrice)}
            </p>
            {hasDiscount && (
              <>
                <span className="text-lg text-muted line-through">
                  ${money(product?.pricing?.originalPrice)}
                </span>
                <span className="rounded-md bg-sale px-2 py-1 text-xs font-black text-white">
                  {discountLabel}
                </span>
              </>
            )}
          </div>

          <p className={`mt-4 flex items-center gap-2 text-sm font-bold ${inStock ? "text-emerald-700" : "text-sale"}`}>
            <span className={`h-2 w-2 rounded-full ${inStock ? "bg-emerald-500" : "bg-sale"}`} />
            {inStock
              ? product.quantity <= 5
                ? `Only ${product.quantity} left in stock`
                : `${product.quantity} in stock`
              : "Out of stock"}
          </p>

          {!isOwner && (
            <div ref={buyRef} className="mt-5 flex flex-wrap items-stretch gap-3">
              <div className="flex h-14 items-center overflow-hidden rounded-full border border-line">
                <button
                  type="button"
                  aria-label="Decrease quantity"
                  disabled={soldOut || updatingQty}
                  onClick={() => handleIncrementQuantity("decrement")}
                  className={stepper}
                >
                  <FaMinus />
                </button>
                <span aria-live="polite" className="grid w-12 place-items-center text-lg font-bold">
                  {updatingQty ? (
                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-brand/30 border-t-brand" />
                  ) : soldOut ? (
                    0
                  ) : (
                    quantity
                  )}
                </span>
                <button
                  type="button"
                  aria-label="Increase quantity"
                  disabled={soldOut || updatingQty}
                  onClick={() => handleIncrementQuantity("increment")}
                  className={stepper}
                >
                  <FaPlus />
                </button>
              </div>
              <div className="hidden flex-1 lg:flex">{buyButton}</div>
              <div className="hidden lg:block">{wishButton}</div>
            </div>
          )}

          <ul className="mt-7 divide-y divide-line border-y border-line">
            {fulfilment.map(({ Icon, title, text }) => (
              <li key={title} className="flex items-center gap-4 py-3.5">
                <Icon className="shrink-0 text-xl text-brand-deep" />
                <span>
                  <span className="block text-sm font-bold">{title}</span>
                  <span className="block text-xs text-muted">{text}</span>
                </span>
              </li>
            ))}
          </ul>

          <ProductSeller productData={product} />
        </div>
      </div>

      <SectionNav
        sections={[
          ["description", "Description"],
          ["details", "Details"],
          ["reviews", "Reviews"],
        ]}
      />

      {[
        [
          "description",
          "Description",
          <p key="d" className="max-w-[72ch] whitespace-pre-line text-base leading-8 text-ink/80 [overflow-wrap:anywhere]">
            {product?.description}
          </p>,
        ],
        [
          "details",
          "Details",
          <dl key="s" className="grid gap-x-10 sm:grid-cols-2">
            {specs.map(([label, value]) => (
              <div key={label} className="flex justify-between gap-6 border-b border-line py-3 text-sm">
                <dt className="text-muted">{label}</dt>
                <dd className="text-right font-bold">{value}</dd>
              </div>
            ))}
          </dl>,
        ],
        ["reviews", "Reviews", <ProductReviewsList key="r" avgRating={product?.avgRating} />],
      ].map(([id, title, content]) => (
        <section
          key={id}
          id={id}
          className="grid scroll-mt-40 gap-6 border-b border-line py-10 lg:grid-cols-[260px_1fr]"
        >
          <h2 className="text-2xl font-bold tracking-tight">{title}</h2>
          <div className="min-w-0">{content}</div>
        </section>
      ))}

      <RelatedProducts category={product?.category} currentId={productId} />

      {!isOwner && showBuyBar && (
        <div className="enter fixed inset-x-0 bottom-0 z-30 border-t border-line bg-white/95 backdrop-blur max-lg:hidden">
          <div className="shell flex items-center gap-4 py-3 pr-4 lg:pr-56">
            <img src={product?.images?.[0]?.url} alt="" className="hidden h-12 w-12 rounded-md object-cover sm:block" />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-bold">{product?.name}</p>
              <p className="text-lg font-black text-brand-deep">${money(finalPrice)}</p>
            </div>
            <div className="flex w-48 shrink-0">{buyButton}</div>
          </div>
        </div>
      )}

      {!isOwner && (
        <div className="action-bar lg:hidden">
          {wishButton}
          <div className="flex flex-1">{buyButton}</div>
        </div>
      )}

      <ChooseDeliveryModal
        showPopup={showPopup}
        handleShowPopup={handleShowPopup}
        handleSelectFulfillmentMethod={handleAddToCart}
      />
      </div>
      </div>
    </div>
  );
};

export default ProductDetails;
