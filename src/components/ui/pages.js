import { matchPath } from "react-router-dom";

const settings = (title, parent) => ({ title, parent });

/** Heading for every routed page; pages with their own hero are left out. */
export const PAGES = [
  ["/search-product", "Search results"],
  ["/home/categories", "All categories", "Pick a category, or jump straight to what is inside it"],
  ["/all-boosted", "Featured products", "Hand-picked listings from sellers"],
  ["/cart", "Your cart", "Check your items, delivery and payment"],
  ["/order-history", "Orders", "Track what you bought and what you sold"],
  ["/order-history/order-details/:orderId", "Order details", undefined, "/order-history"],
  ["/order-history/order-received-details/:orderId", "Received order", undefined, "/order-history"],
  ["/order-details/:orderId", "Order details"],
  ["/favourites", "Favourites", "Everything you saved for later"],
  ["/account/peronal-info", "My profile", "Your photo, name and contact details"],
  ["/account/my-wallet", "Wallet", "Balance, funds and payouts"],
  ["/account/my-listings", "My listings", "Products and services you sell"],
  ["/account/subscriptions", "Subscription", "Your current plan"],
  ["/account/subscriptions/upgrade-plan/add-payment-details", "Payment details"],
  ["/subscriptions", "Choose a plan", "More listings and boosts"],
  ["/subscriptions/add-payment-details", "Payment details"],
  ["/add-product", "List a product", "Add photos, a price and how buyers get it"],
  ["/edit-product/:productId", "Edit product"],
  ["/product-review", "Review your product", "Check everything before it goes live"],
  ["/add-service", "List a service", "Show what you do, where, and how to reach you"],
  ["/services/edit-service/:serviceId", "Edit service"],
  ["/service-review", "Review your service", "Check everything before it goes live"],
  ["/add-job", "Post a job", "Tell people about the role and how to apply"],
  ["/job-review", "Review your job post", "This is what applicants will see"],
  ["/manage-discount", "Discounts", "Run offers on your products"],
  ["/would-you-boost-your-product", "Boost your product"],
  ["/boost-service", "Boost your service"],
  ["/boost-post", "Boost your post"],
  ["/choose-package-to-boost-service", "Choose a boost plan"],
  ["/profile-setup", "Set up your profile"],
  ["/review-profile-image", "Review your profile"],
  ["/add-location", "Add your location"],
  ["/add-service-or-product", "What will you sell?"],
  ["/services/:serviceId", "Service details"],
  ["/job/:jobId", "Job details"],
  ["/seller-profile/:sellerId", "Seller profile"],
  ["/affiliate", "Affiliate dashboard", "Your referrals and earnings"],
].map(([path, title, subtitle, parent]) => [path, { title, subtitle, parent }]);

PAGES.push(
  ["/settings", settings("Notifications")],
  ["/settings/payment", settings("Payment")],
  ["/settings/addresses", settings("Addresses")],
  ["/settings/addresses/add-addresses", settings("Add a delivery address", "/settings/addresses")],
  ["/settings/addresses/edit-addresses/:id", settings("Edit address", "/settings/addresses")],
  ["/settings/edit-home-adress", settings("Edit your location", "/settings/addresses")],
  ["/settings/change-password", settings("Change password")],
  ["/settings/deactivate-listing", settings("Deactivate listings")],
  ["/settings/support-request", settings("Support")],
  ["/settings/support-request/email-support", settings("Email support", "/settings/support-request")],
  ["/settings/support-request/live-chat", settings("Live chat", "/settings/support-request")],
  ["/settings/privacy-policy", settings("Privacy policy")],
  ["/settings/terms-and-conditions", settings("Terms and conditions")],
  ["/settings/delete-account", settings("Delete account")]
);

PAGES.push(
  ["/home/categories/:category", {}],
  ["/categories/:category/:subCategory", {}]
);

// These draw their own hero.
[
  "/account/peronal-info",
  "/seller-profile/:sellerId",
  "/home/categories/:category",
  "/categories/:category/:subCategory",
].forEach((path) => {
  PAGES.find(([known]) => known === path)[1].bare = true;
});

/** Whether the page gets the standard hero, so its content sits on a sheet. */
export const hasHero = (pathname) =>
  PAGES.some(([path, page]) => !page.bare && matchPath(path, pathname));

// On phones these open with an edge-to-edge photo instead of the band.
PAGES.find(([path]) => path === "/services/:serviceId")[1].cover = true;

export const isCover = (pathname) =>
  Boolean(matchPath("/products/:productId", pathname) || matchPath("/services/:serviceId", pathname));

export const hasTitle = (pathname) => PAGES.some(([path]) => matchPath(path, pathname));
