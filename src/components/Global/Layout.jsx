import React from "react";
import { useLocation } from "react-router-dom";
import Navbar from "./Navbar";
import Footer from "./Footer";
import AdminChatFloatingButton from "./AdminChatFloatingButton";
import PageHeader, { PageBackProvider } from "../ui/PageHeader";
import TabBar from "./TabBar";
import AccountShell from "./AccountShell";
import { hasHero, isCover } from "../ui/pages";
import { hasActionBar, showsTabs } from "./mobileRoutes";

// Full-screen tasks: no footer or floating button getting in the way.
const BARE = ["/chats", "/admin-chat"];
const NO_FOOTER = ["/login", "/sign-up", "/forgot-password", "/verify-otp", "/update-password", "/password-updated"];

const Layout = ({ page }) => {
  const { pathname } = useLocation();
  const bare = BARE.includes(pathname);
  const tabs = showsTabs(pathname);

  return (
    <PageBackProvider>
      <div
        className={`relative flex min-h-screen flex-col ${tabs ? "has-tabbar" : ""} ${
          hasActionBar(pathname) ? "has-actionbar" : ""
        }`}
      >
        <Navbar />
        <main className="flex flex-1 flex-col">
          <PageHeader />
          {hasHero(pathname) ? (
            <div className={`page-sheet ${isCover(pathname) ? "max-lg:!mt-0 max-lg:!rounded-none max-lg:!pt-0" : ""}`}>
              <AccountShell>{page}</AccountShell>
            </div>
          ) : (
            page
          )}
        </main>
        {!bare && !NO_FOOTER.includes(pathname) && (
          <div className="hidden lg:block">
            <Footer />
          </div>
        )}
        {!bare && (
          <div className="hidden lg:block">
            <AdminChatFloatingButton />
          </div>
        )}
        {tabs && <TabBar />}
      </div>
    </PageBackProvider>
  );
};

export default Layout;
