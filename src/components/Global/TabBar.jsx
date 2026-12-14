import { useContext, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { FiBriefcase, FiChevronRight, FiPercent, FiPlus, FiShoppingBag, FiTool } from "react-icons/fi";
// Outline when idle, filled when you are there.
import {
  HiChatBubbleOvalLeft,
  HiHome,
  HiOutlineChatBubbleOvalLeft,
  HiOutlineHome,
  HiOutlineSquares2X2,
  HiOutlineUser,
  HiOutlineWallet,
  HiSquares2X2,
  HiUser,
  HiWallet,
} from "react-icons/hi2";
import { toast } from "react-toastify";
import { AuthContext } from "../../context/authContext";
import Modal from "../ui/Modal";
import { askLogin } from "../ui/loginPrompt";

const SELL = [
  [FiShoppingBag, "Sell a product", "Delivery or self pickup", "/add-product"],
  [FiTool, "Offer a service", "Get booked for what you do", "/add-service"],
  [FiBriefcase, "Post a job", "Find the right person", "/add-job"],
  [FiPercent, "Manage discounts", "Run offers on your products", "/manage-discount"],
];

/** The bottom navigation on phones and tablets. */
const TabBar = () => {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { user, userProfile } = useContext(AuthContext);
  const [selling, setSelling] = useState(false);
  const signedIn = Boolean(user?.token);
  const influencer = user?.role === "influencer";

  const go = (to, reason) => {
    if (reason && !signedIn) return askLogin(reason);
    navigate(to);
  };

  const sell = (to) => {
    setSelling(false);
    if (!signedIn) return askLogin("start selling");
    // Products need a connected bank account, as on the "What will you sell?" page.
    if (to === "/add-product" && !userProfile?.stripeConnectedAccount?.id) {
      toast.warn("Add Your Bank Account First");
      return navigate("/settings/payment", { state: { from: "/add-service-or-product" } });
    }
    navigate(to, { state: { from: pathname } });
  };

  const home = { label: "Home", Idle: HiOutlineHome, Lit: HiHome };
  const account = { label: "Account", Idle: HiOutlineUser, Lit: HiUser, to: "/account/peronal-info" };
  const tabs = influencer
    ? [
        { ...home, to: "/affiliate" },
        { label: "Wallet", Idle: HiOutlineWallet, Lit: HiWallet, to: "/account/my-wallet" },
        account,
      ]
    : [
        { ...home, to: "/" },
        { label: "Browse", Idle: HiOutlineSquares2X2, Lit: HiSquares2X2, to: "/home/categories" },
        null,
        { label: "Chats", Idle: HiOutlineChatBubbleOvalLeft, Lit: HiChatBubbleOvalLeft, to: "/chats", reason: "chat with sellers" },
        { ...account, reason: "open your account" },
      ];

  const activeIndex = tabs.findIndex((tab) => tab?.to === pathname);

  return (
    <>
      {/* A floating frosted dock; the blue circle slides to the current tab. */}
      <nav
        aria-label="Main"
        className="pointer-events-none fixed inset-x-0 bottom-0 z-40 px-5 pb-[calc(14px+env(safe-area-inset-bottom))] lg:hidden"
      >
        <div className="dock pointer-events-auto relative mx-auto max-w-sm rounded-full p-1.5">
          {activeIndex >= 0 && (
            <span
              aria-hidden="true"
              className="absolute bottom-1.5 left-1.5 top-1.5 flex items-center justify-center transition-transform duration-500 ease-[cubic-bezier(0.34,1.4,0.5,1)] motion-reduce:transition-none"
              style={{
                width: `calc((100% - 12px) / ${tabs.length})`,
                transform: `translateX(${activeIndex * 100}%)`,
              }}
            >
              <span key={activeIndex} className="dock-drop h-[46px] w-[46px] shrink-0 rounded-full bg-brand shadow-[0_8px_16px_-6px_rgba(0,152,234,0.75)]" />
            </span>
          )}
          <ul className="relative flex h-[46px] items-stretch">
            {tabs.map((tab) => {
              if (!tab) {
                return (
                  <li key="sell" className="flex flex-1 items-center justify-center">
                    <button
                      type="button"
                      onClick={() => setSelling(true)}
                      aria-label="Sell"
                      className="-my-3 grid h-[68px] w-[68px] shrink-0 place-items-center rounded-full bg-white shadow-[0_10px_24px_-10px_rgba(11,27,63,0.45)] transition active:scale-90"
                    >
                      <span className="grid h-[58px] w-[58px] place-items-center rounded-full bg-gradient-to-br from-brand to-brand-deep text-white">
                        <FiPlus className={`text-[26px] transition-transform duration-300 ${selling ? "rotate-[135deg]" : ""}`} />
                      </span>
                    </button>
                  </li>
                );
              }
              const { label, Idle, Lit, to, reason } = tab;
              const active = pathname === to;
              const Icon = active ? Lit : Idle;
              return (
                <li key={to} className="flex-1">
                  <button
                    type="button"
                    onClick={() => go(to, reason)}
                    aria-current={active ? "page" : undefined}
                    aria-label={label}
                    className={`grid h-full w-full place-items-center transition-colors duration-300 ${
                      active ? "text-white" : "text-ink/55"
                    }`}
                  >
                    <Icon key={String(active)} className={`text-[23px] ${active ? "dock-pop" : ""}`} />
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      </nav>

      <Modal open={selling} onClose={() => setSelling(false)} title="What are you listing?">
        <ul className="-mx-2">
          {SELL.map(([Icon, title, hint, to]) => (
            <li key={to}>
              <button
                type="button"
                onClick={() => sell(to)}
                className="flex w-full items-center gap-4 rounded-2xl px-2 py-3 text-left active:bg-canvas"
              >
                <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-brand-soft text-xl text-brand-deep">
                  <Icon />
                </span>
                <span className="flex-1">
                  <span className="block font-bold">{title}</span>
                  <span className="block text-sm text-muted">{hint}</span>
                </span>
                <FiChevronRight className="text-muted" />
              </button>
            </li>
          ))}
        </ul>
      </Modal>
    </>
  );
};

export default TabBar;
