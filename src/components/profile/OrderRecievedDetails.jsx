import Modal from "../ui/Modal";
import OrderView, { OrderGroup, UploadBox } from "./OrderView";
import React, { useContext, useEffect, useMemo, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { IoIosStar } from "react-icons/io";
import { AuthContext } from "../../context/authContext";
import axios from "axios";
import { BASE_URL } from "../../api/api";
import { toast } from "react-toastify";
import ButtonLoader from "../Global/ButtonLoader";
import { resolveOrderStatus } from "./orderTrackingUtils";
import {
  db,
  collection,
  doc,
  query,
  getDocs,
  updateDoc,
  deleteDoc,
} from "../../firebase/firebase";
import { where } from "firebase/firestore";

const normalizeOrdersResponse = (payload) => {
  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload?.data)) return payload.data;
  if (Array.isArray(payload?.orders)) return payload.orders;
  if (Array.isArray(payload?.data?.orders)) return payload.data.orders;
  if (Array.isArray(payload?.data?.data)) return payload.data.data;
  return [];
};

const formatAddress = (address) => {
  if (!address) return "—";
  return [
    address.apartment_suite,
    address.streetAddress,
    address.city,
    address.state,
    address.zipCode,
    address.country,
  ]
    .filter(Boolean)
    .join(", ");
};

const getProductImage = (product) => {
  const images = product?.images || [];
  const display = images.find((img) => img?.displayImage);
  return display?.url || images[0]?.url || "";
};

const buildSellerGroups = (order) => {
  const groups = [];

  // New API shape
  order?.sellersProducts?.forEach((sellerProduct) => {
    const seller = sellerProduct?.seller || {};
    sellerProduct?.fulfillmentMethods?.forEach((fulfillment) => {
      const products = (fulfillment?.products || []).filter(Boolean);
      if (!products.length) return;

      groups.push({
        key: `${seller?.id || seller?._id}-${fulfillment?.method}`,
        seller,
        method: fulfillment?.method,
        products,
        pickupAddress:
          products[0]?.product?.seller?.pickupAddress || seller?.pickupAddress,
      });
    });
  });

  // Legacy API shape fallback
  if (!groups.length && Array.isArray(order?.products)) {
    const delivery = order.products.filter(
      (p) => p?.fulfillmentMethod?.delivery === true
    );
    const pickup = order.products.filter(
      (p) => p?.fulfillmentMethod?.delivery === false
    );
    if (delivery.length) {
      groups.push({
        key: "legacy-delivery",
        seller: delivery[0]?.product?.seller || {},
        method: "delivery",
        products: delivery,
        pickupAddress: delivery[0]?.product?.seller?.pickupAddress,
      });
    }
    if (pickup.length) {
      groups.push({
        key: "legacy-pickup",
        seller: pickup[0]?.product?.seller || {},
        method: "selfPickup",
        products: pickup,
        pickupAddress: pickup[0]?.product?.seller?.pickupAddress,
      });
    }
  }

  return groups;
};

const OrderReceivedDetails = () => {
  const [openFeedbackModal, setOpenFeedbackModal] = useState(false);
  const [openShippingModal, setOpenShippingModal] = useState(false);
  const [statusUpdating, setStatusUpdating] = useState(false);
  const [orderData, setOrderData] = useState(null);
  const location = useLocation();
  const navigate = useNavigate();
  const { user, userProfile } = useContext(AuthContext);
  const [productId, setProductId] = useState("");

  const order = orderData || location?.state?.data;
  const status = resolveOrderStatus(order, 0, false);
  const isProcessing = status === "Processing";
  const isShipped = status === "Shipped";
  const canUpdateStatus = isProcessing || isShipped;

  const sellerGroups = useMemo(() => buildSellerGroups(order), [order]);

  const itemCount = useMemo(() => {
    return sellerGroups.reduce(
      (sum, group) =>
        sum +
        group.products.reduce(
          (inner, item) => inner + Number(item?.quantity || 1),
          0
        ),
      0
    );
  }, [sellerGroups]);

  const handleToggleFeedbackModal = (prodId) => {
    setOpenFeedbackModal(!openFeedbackModal);
    setProductId(prodId);
  };

  const applyLocalStatusUpdate = (nextStatus, extra = {}) => {
    const localUpdated = {
      ...(order || {}),
      status: nextStatus,
      ...extra,
    };
    setOrderData(localUpdated);
    navigate(location.pathname, {
      replace: true,
      state: {
        ...(location.state || {}),
        data: localUpdated,
        type: location?.state?.type || "orders-received-current",
      },
    });
  };

  const syncOrderFromApi = async (orderId) => {
    try {
      const res = await axios.get(
        `${BASE_URL}/users/seller-orders?page=1&limit=50`,
        {
          headers: { Authorization: `Bearer ${user?.token}` },
        }
      );
      const list = normalizeOrdersResponse(res?.data);
      const freshOrder = list.find((item) => item?._id === orderId);
      if (freshOrder) {
        setOrderData(freshOrder);
        navigate(location.pathname, {
          replace: true,
          state: {
            ...(location.state || {}),
            data: freshOrder,
            type: location?.state?.type || "orders-received-current",
          },
        });
        return freshOrder;
      }
    } catch (error) {
      // fallback to local update below
    }
    return null;
  };

  const handleOutForDelivery = async () => {
    if (!order?._id || statusUpdating) return;

    setStatusUpdating(true);
    try {
      const res = await axios.put(
        `${BASE_URL}/users/seller-order-status/${order._id}`,
        { status: "OUT_FOR_DELIVERY" },
        {
          headers: {
            Authorization: `Bearer ${user?.token}`,
          },
        }
      );

      toast.success(
        res?.data?.message || "Order marked as out for delivery."
      );
      applyLocalStatusUpdate(
        res?.data?.data?.status || "OUT_FOR_DELIVERY",
        res?.data?.data ? { ...res.data.data } : {}
      );
      await syncOrderFromApi(order._id);
    } catch (error) {
      toast.error(error?.response?.data?.message || "Something went wrong.");
    } finally {
      setStatusUpdating(false);
    }
  };

  const handleStatusClick = () => {
    if (isProcessing) {
      setOpenShippingModal(true);
      return;
    }
    if (isShipped) {
      handleOutForDelivery();
    }
  };

  const handleShippingSuccess = async (payload = {}) => {
    const orderId = order?._id;
    const localUpdated = {
      ...(order || {}),
      status: payload?.status || "SHIPPING",
      shipment: {
        ...(order?.shipment || {}),
        shipmentName: payload?.shipmentName,
        trackingId: payload?.trackingId,
        shippingProof: payload?.shippingProof,
      },
      ...(payload?.order || {}),
    };

    setOrderData(localUpdated);
    setOpenShippingModal(false);

    navigate(location.pathname, {
      replace: true,
      state: {
        ...(location.state || {}),
        data: localUpdated,
        type: location?.state?.type || "orders-received-current",
      },
    });

    if (orderId) {
      await syncOrderFromApi(orderId);
    }
  };

  function formatDate(isoDate) {
    if (!isoDate) {
      return null;
    }
    const date = new Date(isoDate);

    const options = {
      year: "numeric",
      month: "short",
      day: "numeric",
      timeZone: "UTC",
    };
    return new Intl.DateTimeFormat("en-US", options).format(date);
  }

  useEffect(() => {
    if (location?.state?.data) {
      setOrderData(location.state.data);
    }
  }, []);

  // Delete chat room in Firestore when order is Delivered
  useEffect(() => {
    const isDelivered =
      status === "Delivered" ||
      order?.status === "DELIVERED" ||
      order?.status === "Delivered";

    if (!isDelivered || !order) return;

    const orderIdToFind = order?.orderId;
    const orderObjIdToFind = order?._id;

    const deleteChatForDeliveredOrder = async () => {
      try {
        const chatRef = collection(db, "chat-v2");
        let docsToDelete = [];

        if (orderIdToFind) {
          const q1 = query(chatRef, where("order_id", "==", orderIdToFind));
          const snap1 = await getDocs(q1);
          docsToDelete.push(...snap1.docs);
        }

        if (orderObjIdToFind) {
          const q2 = query(chatRef, where("order_id", "==", orderObjIdToFind));
          const snap2 = await getDocs(q2);
          docsToDelete.push(...snap2.docs);
        }

        const uniqueDocs = Array.from(
          new Map(docsToDelete.map((docSnap) => [docSnap.id, docSnap])).values()
        );

        for (const docSnap of uniqueDocs) {
          try {
            await updateDoc(doc(db, "chat-v2", docSnap.id), {
              chat_status: false,
            });
            await deleteDoc(doc(db, "chat-v2", docSnap.id));
            console.log("Chat room deleted for delivered order:", docSnap.id);
          } catch (err) {
            console.error("Error updating/deleting chat doc:", err);
          }
        }
      } catch (error) {
        console.error("Error querying chat room for delivered order:", error);
      }
    };

    deleteChatForDeliveredOrder();
  }, [status, order?.status, order?.orderId, order?._id]);

  const buyer = order?.placerDetails;
  const phoneOf = (number) => (number?.value ? `+${number?.code || "1"} ${number.value}` : null);

  if (!order) {
    return <p className="surface p-10 text-center text-muted">Order not found.</p>;
  }

  const delivered = status === "Delivered" || order?.status === "DELIVERED" || order?.status === "Delivered";
  const shipment = order?.shipment;
  const last4 =
    order?.paymentMethod === "Card"
      ? order?.stripeCustomer?.paymentMethod?.last4 || userProfile?.stripeCustomer?.paymentMethod?.last4
      : userProfile?.stripeConnectedAccount?.external_account?.last4;

  return (
    <div className="shell py-4 lg:py-6">
      <OrderView
        number={order?._id?.slice(-7)}
        date={formatDate(order?.createdAt)}
        status={status}
        address={formatAddress(order?.deliveryAddress)}
        payment={`${order?.paymentMethod === "Card" ? "Card" : "Wallet"} **** ${last4 || "----"}`}
        itemCount={itemCount}
        subtotal={order?.total}
        total={order?.total}
        shipment={
          ["Shipped", "Out for Delivery", "Delivered"].includes(status) &&
          (shipment?.trackingId || shipment?.shippingProof || shipment?.shipmentName)
            ? shipment
            : null
        }
        proof={status === "Delivered" ? order?.delivery?.deliveryProof : null}
        action={
          canUpdateStatus && (
            <button type="button" onClick={handleStatusClick} disabled={statusUpdating} className="btn-primary w-full !py-3">
              {statusUpdating ? "Updating..." : isProcessing ? "Add shipment details" : "Mark out for delivery"}
            </button>
          )
        }
      >
        {sellerGroups.length === 0 && <p className="surface p-6 text-sm text-muted">No products in this order.</p>}
        {sellerGroups.map((group) => {
          const sellerId = group.seller?.id || group.seller?._id;
          const isPickup = group.method === "selfPickup";
          const chatData = {
            id: sellerId || "admin_id",
            adminId: "admin_id",
            userName: user?.name || user?.userName || user?.first_name || user?.user?.name || "User",
            orderId: order?.orderId || "",
            lastMessage: {
              profileImage: group.products[0]?.product?.seller?.profileImage,
              profileName: group.seller?.name || "Admin",
              id: sellerId || "admin_id",
            },
          };

          return (
            <OrderGroup
              key={group.key}
              name={buyer?.name || group.seller?.name || "Buyer"}
              phone={phoneOf(isPickup ? group.seller?.phoneNumber : buyer?.phoneNumber)}
              isPickup={isPickup}
              products={group.products}
              note={isPickup ? `Pickup at ${formatAddress(group.pickupAddress)}` : "To be delivered to the buyer's address."}
              chat={delivered ? null : chatData}
            />
          );
        })}
      </OrderView>

      <FeedBackModal
        onclick={handleToggleFeedbackModal}
        openFeedbackModal={openFeedbackModal}
        data={order}
        productId={productId}
        setProductId={setProductId}
      />
      <ShippingStatusModal
        open={openShippingModal}
        onClose={() => setOpenShippingModal(false)}
        orderId={order?._id}
        onSuccess={handleShippingSuccess}
      />
    </div>
  );
};

export default OrderReceivedDetails;

const ShippingStatusModal = ({ open, onClose, orderId, onSuccess }) => {
  const { user } = useContext(AuthContext);
  const [shipmentName, setShipmentName] = useState("");
  const [trackingId, setTrackingId] = useState("");
  const [shippingProof, setShippingProof] = useState(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const [loading, setLoading] = useState(false);

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toast.error("Please upload an image file.");
      return;
    }
    setShippingProof(file);
    setPreviewUrl(URL.createObjectURL(file));
  };

  const handleClose = () => {
    setShipmentName("");
    setTrackingId("");
    setShippingProof(null);
    setPreviewUrl("");
    onClose();
  };

  const handleSubmit = async () => {
    if (!shipmentName.trim()) {
      toast.error("Please enter shipment name.");
      return;
    }
    if (!trackingId.trim()) {
      toast.error("Please enter tracking ID.");
      return;
    }
    if (!shippingProof) {
      toast.error("Please upload shipping proof image.");
      return;
    }
    if (!orderId) {
      toast.error("Order ID not found.");
      return;
    }

    setLoading(true);
    try {
      const formData = new FormData();
      formData.append("status", "SHIPPING");
      formData.append("shipmentName", shipmentName.trim());
      formData.append("trackingId", trackingId.trim());
      formData.append("shippingProof", shippingProof);

      const res = await axios.put(
        `${BASE_URL}/users/seller-order-status/${orderId}`,
        formData,
        {
          headers: {
            Authorization: `Bearer ${user?.token}`,
            "Content-Type": "multipart/form-data",
          },
        }
      );

      toast.success(res?.data?.message || "Order marked as shipping.");
      onSuccess?.({
        status: "SHIPPING",
        shipmentName: shipmentName.trim(),
        trackingId: trackingId.trim(),
        shippingProof: res?.data?.data?.shipment?.shippingProof || previewUrl,
        order: res?.data?.data,
      });
      setShipmentName("");
      setTrackingId("");
      setShippingProof(null);
      setPreviewUrl("");
      onClose();
    } catch (error) {
      toast.error(error?.response?.data?.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  const text = (label, value, set, placeholder) => (
    <label className="block text-sm font-bold">
      {label}
      <input value={value} onChange={(e) => set(e.target.value)} placeholder={placeholder} className="field mt-1.5 font-normal" />
    </label>
  );

  return (
    <Modal
      open={open}
      onClose={handleClose}
      title="Add shipment details"
      description="Enter the tracking number and add a photo of the receipt that shows it."
      className="max-w-md"
    >
      <div className="space-y-4">
        {text("Carrier or shipment name", shipmentName, setShipmentName, "Enter shipment name")}
        {text("Tracking ID", trackingId, setTrackingId, "Enter tracking ID")}
        <UploadBox preview={previewUrl} hint="PNG or JPG, up to 5MB" accept="image/*" onChange={handleFileChange} />
        <button type="button" onClick={handleSubmit} disabled={loading} className="btn-primary w-full !py-3">
          {loading ? <ButtonLoader /> : "Mark as shipped"}
        </button>
      </div>
    </Modal>
  );
};

const FeedBackModal = ({
  onclick,
  openFeedbackModal,
  data,
  productId,
  setProductId,
}) => {
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [rating, setRating] = useState(0);
  const { user } = useContext(AuthContext);
  const [loading, setLoading] = useState(false);
  const [review, setReview] = useState("");

  const handleCloseSuccessModal = () => {
    setShowSuccessModal(false);
    onclick();
  };

  const handleSubmitFeedback = async () => {
    console.log("User Feedback Rating:", rating);
    if (!review) {
      toast.error("Please write a review.");
      return;
    }
    if (!productId || !data) {
      toast.error("Something went wrong.");
      return;
    }
    setLoading(true);
    try {
      const res = await axios.post(
        `${BASE_URL}/users/product-review/${data?._id}/${productId}`,
        {
          rating: rating,
          description: review,
        },
        {
          headers: {
            Authorization: `Bearer ${user?.token}`,
          },
        }
      );

      console.log("feedback res >>>", res);
      if (res?.status === 201) {
        setShowSuccessModal(true);
        setProductId("");
        setReview("");
        setRating(0);
      }
    } catch (error) {
      console.log("err while posting feedback >>>>", error);
      toast.error(error?.response?.data?.message || "Something went wrong");
      onclick();
      setProductId("");
      setReview("");
      setRating(0);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
    <Modal open={Boolean(openFeedbackModal) && !showSuccessModal} onClose={onclick} title="How was your experience?" className="max-w-md">
      <div className="mb-4 flex justify-center gap-2" role="radiogroup" aria-label="Rating">
        {[1, 2, 3, 4, 5].map((star) => (
          <button
            key={star}
            type="button"
            role="radio"
            aria-checked={rating === star}
            aria-label={`${star} stars`}
            onClick={() => setRating(star)}
            className={`text-4xl transition active:scale-90 ${star <= rating ? "text-amber-400" : "text-slate-300"}`}
          >
            <IoIosStar />
          </button>
        ))}
      </div>
      <textarea
        rows={5}
        value={review}
        onChange={(e) => setReview(e.target.value)}
        placeholder="Write your review here"
        className="field !rounded-3xl"
      />
      <button type="button" onClick={handleSubmitFeedback} disabled={loading} className="btn-primary mt-3 w-full !py-3">
        {loading ? <ButtonLoader /> : "Submit review"}
      </button>
    </Modal>
      <Modal open={showSuccessModal} onClose={handleCloseSuccessModal} title="Thank you for your feedback" className="max-w-sm">
        <button type="button" onClick={handleCloseSuccessModal} className="btn-primary w-full">
          Done
        </button>
      </Modal>
    </>
  );
};
