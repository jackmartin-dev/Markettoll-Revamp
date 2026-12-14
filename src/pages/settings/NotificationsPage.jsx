import { FiHeart, FiMessageCircle, FiPackage, FiZap } from "react-icons/fi";
import { Panel, Toggle } from "../../components/Settings/ui";
import React, { useContext, useEffect, useState } from "react";
import { AuthContext } from "../../context/authContext";
import axios from "axios";
import { BASE_URL } from "../../api/api";

const NotificationsPage = () => {
  const { userProfile, user, fetchUserProfile } = useContext(AuthContext);

  const [notificationSettings, setNotificationSettings] = useState({
    boostedProductsAndServices: false,
    wishlistItems: false,
    chatMessages: false,
    customerSupport: false,
  });

  useEffect(() => {
    if (userProfile?.pushNotificationOptions) {
      setNotificationSettings({
        boostedProductsAndServices:
          userProfile.pushNotificationOptions.boostedProductsAndServices ??
          false,
        wishlistItems:
          userProfile.pushNotificationOptions.wishlistItems ?? false,
        chatMessages: userProfile.pushNotificationOptions.chatMessages ?? false,
        customerSupport:
          userProfile.pushNotificationOptions.customerSupport ?? false,
      });
    }
  }, [userProfile]);

  const handleChange = async (settingKey) => {
    const updatedSettings = {
      ...notificationSettings,
      [settingKey]: !notificationSettings[settingKey],
    };
    console.log("updatedNotes >>", updatedSettings);

    setNotificationSettings(updatedSettings);

    try {
      const res = await axios.put(
        `${BASE_URL}/users/push-notification-options`,
        updatedSettings,
        {
          headers: {
            Authorization: `Bearer ${user?.token}`,
          },
        }
      );
      console.log("Notification setting updated successfully!", res);

      if (res?.status === 200) {
        fetchUserProfile();
      }
    } catch (error) {
      console.error("Error updating notification setting:", error);
    }
  };

  const options = [
    ["boostedProductsAndServices", FiZap, "Product alerts", "Instant alerts for newly listed products matching your interests."],
    ["wishlistItems", FiHeart, "Wishlist updates", "When something on your wishlist becomes available or goes on sale."],
    ["chatMessages", FiMessageCircle, "Seller messages", "Inquiries, messages and updates about your listed products."],
    ["customerSupport", FiPackage, "Customer support", "Order status, including confirmations, shipments and deliveries."],
  ];

  return (
    <Panel title="Push notifications" text="Choose what reaches this device.">
      <ul className="divide-y divide-line">
        {options.map(([key, Icon, title, text]) => (
          <li key={key} className="flex items-center gap-4 py-4 first:pt-0 last:pb-0">
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-brand-soft text-lg text-brand-deep">
              <Icon />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block font-bold">{title}</span>
              <span className="block text-sm text-muted">{text}</span>
            </span>
            <Toggle label={title} checked={userProfile?.pushNotificationOptions?.[key]} onChange={() => handleChange(key)} />
          </li>
        ))}
      </ul>
    </Panel>
  );
};

export default NotificationsPage;
