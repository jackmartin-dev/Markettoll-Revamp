import { matchPath } from "react-router-dom";

const matches = (patterns, pathname) => patterns.some((path) => matchPath(path, pathname));

// Screens that are not a "top level" place: auth, a single item, or a task with
// its own bottom button.
const NO_TABS = [
  "/order-history/order-details/:orderId",
  "/order-history/order-received-details/:orderId",
  "/login",
  "/sign-up",
  "/forgot-password",
  "/verify-otp",
  "/update-password",
  "/password-updated",
  "/add-phone-number",
  "/admin-chat",
  "/products/:productId",
  "/services/:serviceId",
  "/services/edit-service/:serviceId",
  "/job/:jobId",
  "/cart",
  "/add-product",
  "/add-service",
  "/add-job",
  "/edit-product/:productId",
  "/product-review",
  "/service-review",
  "/job-review",
];

// Screens that pin their main action to the bottom.
const ACTION_BAR = [
  "/edit-product/:productId",
  "/services/edit-service/:serviceId",
  "/order-history/order-details/:orderId",
  "/order-history/order-received-details/:orderId",
  "/products/:productId",
  "/services/:serviceId",
  "/job/:jobId",
  "/cart",
  "/add-product",
  "/add-service",
  "/add-job",
  "/product-review",
  "/service-review",
  "/job-review",
];

export const showsTabs = (pathname) => !matches(NO_TABS, pathname);
export const hasActionBar = (pathname) => matches(ACTION_BAR, pathname);
