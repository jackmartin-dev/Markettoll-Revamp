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

const formatDate = (isoDate) => {
  if (!isoDate) return "—";
  return new Intl.DateTimeFormat("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  }).format(new Date(isoDate));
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
          products[0]?.product?.seller?.pickupAddress ||
          seller?.pickupAddress,
      });
    });
  });

  return groups;
};

const OrderDetails = () => {
  const { user } = useContext(AuthContext);

  const [openFeedbackModal, setOpenFeedbackModal] = useState(false);
  const [openConfirmDeliveryModal, setOpenConfirmDeliveryModal] =
    useState(false);
  const [productId, setProductId] = useState("");
  const [orderData, setOrderData] = useState(null);
  const location = useLocation();
  const navigate = useNavigate();
  const order = orderData || location?.state?.data;
console.log(order,orderData,"orderData")
  const status = resolveOrderStatus(order, 0, false);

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

  const subtotal = useMemo(() => {
    const fromProducts = sellerGroups.reduce((sum, group) => {
      return (
        sum +
        group.products.reduce((inner, item) => {
          const price = Number(item?.product?.price || 0);
          const qty = Number(item?.quantity || 1);
          return inner + price * qty;
        }, 0)
      );
    }, 0);

    return Number(order?.total ?? fromProducts);
  }, [sellerGroups, order]);

  const cardLast4 =
    order?.stripeCustomer?.paymentMethod?.last4 ||
    order?.paymentMethodLast4 ||
    "";

  const canMarkReceived = status === "Out for Delivery";

  const handleToggleFeedbackModal = (prodId) => {
    setOpenFeedbackModal((prev) => !prev);
    setProductId(prodId);
  };

  const handleConfirmDeliverySuccess = (payload = {}) => {
    const updated = {
      ...(order || {}),
      status: payload?.status || "DELIVERED",
      delivery: {
        ...(order?.delivery || {}),
        deliveryProof:
          payload?.deliveryProof || order?.delivery?.deliveryProof,
        deliveredAt: payload?.deliveredAt || new Date().toISOString(),
      },
      ...(payload?.order || {}),
    };

    setOrderData(updated);
    setOpenConfirmDeliveryModal(false);
    navigate(location.pathname, {
      replace: true,
      state: {
        ...(location.state || {}),
        data: updated,
        type: location?.state?.type || "current-orders",
      },
    });
  };

  if (!order) {
    return <p className="surface p-10 text-center text-muted">Order not found.</p>;
  }

  const delivered = status === "Delivered" || order?.status === "DELIVERED" || order?.status === "Delivered";
  const shipment = order?.shipment;

  return (
    <>
      <OrderView
        number={order?.orderId}
        date={formatDate(order?.createdAt)}
        status={status}
        address={formatAddress(order?.deliveryAddress)}
        payment={`${order?.paymentMethod === "Card" ? "Card" : "Wallet"} **** ${cardLast4 || "----"}`}
        itemCount={itemCount}
        subtotal={subtotal}
        total={order?.total ?? subtotal}
        shipment={shipment?.trackingId || shipment?.shippingProof || shipment?.shipmentName ? shipment : null}
        proof={status === "Delivered" ? order?.delivery?.deliveryProof : null}
        action={
          status !== "Delivered" && (
            <button
              type="button"
              disabled={!canMarkReceived}
              onClick={() => setOpenConfirmDeliveryModal(true)}
              className="btn-primary w-full !py-3"
            >
              {canMarkReceived ? "Mark as received" : "Mark as received once it is out for delivery"}
            </button>
          )
        }
      >
        {sellerGroups.length === 0 && <p className="surface p-6 text-sm text-muted">No products in this order.</p>}
        {sellerGroups.map((group) => {
          const sellerId = group.seller?.id || group.seller?._id;
          const phone = group.seller?.phoneNumber;
          const isPickup = group.method === "selfPickup";
          const chatData = {
            id: sellerId,
            adminId: "admin_id",
            userName: user?.name,
            orderId: order?.orderId || "",
            lastMessage: {
              profileImage: group.products[0]?.product?.seller?.profileImage,
              profileName: group.seller?.name || "Admin",
              id: sellerId,
            },
          };

          return (
            <OrderGroup
              key={group.key}
              name={group.seller?.name || "Seller"}
              phone={isPickup && phone?.value ? `+${phone?.code || "1"} ${phone.value}` : null}
              isPickup={isPickup}
              products={group.products}
              note={isPickup ? `Pick up at ${formatAddress(group.pickupAddress)}` : "Delivered to your address."}
              chat={delivered ? null : chatData}
            >
              {status === "Delivered" &&
                group.products.map((item) =>
                  item?.hasReviewed ? null : (
                    <button
                      key={item?._id}
                      type="button"
                      onClick={() => handleToggleFeedbackModal(item?._id)}
                      className="btn-primary !py-2 text-sm"
                    >
                      Review {item?.product?.name}
                    </button>
                  )
                )}
            </OrderGroup>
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
      <ConfirmDeliveryModal
        open={openConfirmDeliveryModal}
        onClose={() => setOpenConfirmDeliveryModal(false)}
        orderId={order?._id}
        onSuccess={handleConfirmDeliverySuccess}
      />
    </>
  );
};

export default OrderDetails;

const ConfirmDeliveryModal = ({ open, onClose, orderId, onSuccess }) => {
  const { user } = useContext(AuthContext);
  const [deliveryProof, setDeliveryProof] = useState(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const [loading, setLoading] = useState(false);

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const isValidType =
      file.type === "image/jpeg" ||
      file.type === "image/jpg" ||
      file.type === "image/png";
    if (!isValidType) {
      toast.error("Only JPG and PNG images are allowed.");
      return;
    }

    const maxSize = 20 * 1024 * 1024;
    if (file.size > maxSize) {
      toast.error("Image must be up to 20MB.");
      return;
    }

    setDeliveryProof(file);
    setPreviewUrl(URL.createObjectURL(file));
  };

  const handleClose = () => {
    setDeliveryProof(null);
    setPreviewUrl("");
    onClose();
  };

  const handleSubmit = async () => {
    if (!deliveryProof) {
      toast.error("Please upload delivery proof image.");
      return;
    }
    if (!orderId) {
      toast.error("Order ID not found.");
      return;
    }

    setLoading(true);
    try {
      const formData = new FormData();
      formData.append("deliveryProof", deliveryProof);

      const res = await axios.post(
        `${BASE_URL}/users/confirm-delivery/${orderId}`,
        formData,
        {
          headers: {
            Authorization: `Bearer ${user?.token}`,
            "Content-Type": "multipart/form-data",
          },
        }
      );

      toast.success(res?.data?.message || "Delivery confirmed successfully.");
      onSuccess?.({
        status: res?.data?.data?.status || "DELIVERED",
        deliveryProof:
          res?.data?.data?.delivery?.deliveryProof ||
          res?.data?.data?.deliveryProof ||
          previewUrl,
        deliveredAt: res?.data?.data?.delivery?.deliveredAt,
        order: res?.data?.data,
      });
      setDeliveryProof(null);
      setPreviewUrl("");
      onClose();
    } catch (error) {
      toast.error(error?.response?.data?.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={handleClose}
      title="Confirm delivery"
      description="Upload a photo of what you received. This completes the order."
      className="max-w-md"
    >
      <UploadBox preview={previewUrl} hint="JPG or PNG, up to 20MB" accept="image/jpeg,image/jpg,image/png" onChange={handleFileChange} />
      <button type="button" onClick={handleSubmit} disabled={loading} className="btn-primary mt-4 w-full !py-3">
        {loading ? <ButtonLoader /> : "Confirm delivery"}
      </button>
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

      if (res?.status === 201) {
        setShowSuccessModal(true);
        setProductId("");
        setReview("");
        setRating(0);
      }
    } catch (error) {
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
