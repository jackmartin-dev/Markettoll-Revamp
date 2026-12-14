import { useContext } from "react";
import {
  FiAward,
  FiBell,
  FiBox,
  FiCreditCard,
  FiDollarSign,
  FiEyeOff,
  FiFileText,
  FiHeadphones,
  FiHeart,
  FiHelpCircle,
  FiLock,
  FiLogOut,
  FiMapPin,
  FiPackage,
  FiRadio,
  FiShield,
  FiShoppingCart,
  FiStar,
  FiTrash2,
  FiUsers,
} from "react-icons/fi";
import { AuthContext } from "../../context/authContext";
import { useLogout } from "../ui/useLogout";
import { money } from "../ui/listing";

const VISION_URL = "https://form.jotform.com/officeugeai/markettoll-concept-challenge-2026";

/** Everything the profile menu offers, grouped, for the phone list and the sidebar. */
export const useAccountGroups = () => {
  const { user, userProfile } = useContext(AuthContext);
  const logout = useLogout();
  const influencer = user?.role === "influencer";
  const liveUrl = `https://markettoll-live.vercel.app?token=${encodeURIComponent(JSON.stringify(user))}`;

  const wallet = {
    Icon: FiDollarSign,
    label: "Wallet",
    value: `$${money(userProfile?.walletBalance ?? 0)}`,
    to: "/account/my-wallet",
  };

  const groups = influencer
    ? [["Money", [wallet]]]
    : [
        [
          "Shopping and selling",
          [
            { Icon: FiPackage, label: "Orders", to: "/order-history" },
            { Icon: FiBox, label: "My listings", to: "/account/my-listings" },
            { Icon: FiHeart, label: "Favourites", to: "/favourites" },
            { Icon: FiShoppingCart, label: "Cart", to: "/cart" },
          ],
        ],
        [
          "Money",
          [
            wallet,
            { Icon: FiStar, label: "Subscription", value: userProfile?.subscriptionPlan?.name, to: "/account/subscriptions" },
            { Icon: FiCreditCard, label: "Payment and bank", to: "/settings/payment" },
          ],
        ],
        [
          "Settings",
          [
            { Icon: FiBell, label: "Notifications", to: "/settings" },
            { Icon: FiMapPin, label: "Addresses", to: "/settings/addresses" },
            { Icon: FiLock, label: "Change password", to: "/settings/change-password" },
            { Icon: FiEyeOff, label: "Deactivate listings", to: "/settings/deactivate-listing" },
          ],
        ],
        [
          "Help and more",
          [
            { Icon: FiHeadphones, label: "Chat with admin", to: "/admin-chat" },
            { Icon: FiHelpCircle, label: "Support", to: "/settings/support-request" },
            { Icon: FiRadio, label: "Markettoll Live", href: liveUrl },
            { Icon: FiAward, label: "Markettoll Vision", href: VISION_URL },
            { Icon: FiUsers, label: "Become an affiliate", to: "/sign-up", state: { role: "influencer" } },
            { Icon: FiFileText, label: "Terms and conditions", to: "/settings/terms-and-conditions" },
            { Icon: FiShield, label: "Privacy policy", to: "/settings/privacy-policy" },
          ],
        ],
      ];

  const exit = [{ Icon: FiLogOut, label: "Log out", onClick: logout, danger: true }];
  if (!influencer) exit.push({ Icon: FiTrash2, label: "Delete account", to: "/settings/delete-account", danger: true });

  return [...groups, ["Account", exit]];
};
