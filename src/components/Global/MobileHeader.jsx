import CartIcon from "../ui/CartIcon";
import { useContext, useState } from "react";
import { Link, matchPath, useLocation, useNavigate } from "react-router-dom";
import { FiBell, FiClock, FiSearch, FiX } from "react-icons/fi";
import { AuthContext } from "../../context/authContext";
import { SearchedProductContext } from "../../context/searchedProductContext";
import BackButton from "../ui/BackButton";
import Modal from "../ui/Modal";
import { hasTitle, isCover } from "../ui/pages";

const round = "relative grid h-11 w-11 shrink-0 place-items-center rounded-full text-xl";

const CartButton = ({ count, onClick, className }) => (
  <button type="button" onClick={onClick} aria-label="Cart" data-cart-target className={`${round} ${className}`}>
    <CartIcon count={count} />
  </button>
);

/**
 * Phone headers. Home and search get a greeting and search field; titled pages
 * use PageHeader as their app bar; anything else gets back and cart.
 */
const MobileHeader = ({ searchHistory, onSearch, onPickHistory, notifications, onCart, cartCount, liveUrl }) => {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { user, userProfile } = useContext(AuthContext);
  const { searchQuery, setSearchQuery } = useContext(SearchedProductContext);
  const [focused, setFocused] = useState(false);
  const [bell, setBell] = useState(false);

  const home = pathname === "/";
  const search = matchPath("/search-product", pathname);
  const influencer = user?.role === "influencer";
  const auth = ["/login", "/sign-up", "/forgot-password", "/verify-otp", "/update-password", "/password-updated", "/add-phone-number"];
  // The chat screens bring their own header.
  if (auth.includes(pathname) || ["/chats", "/admin-chat"].includes(pathname)) return null;
  if (!home && !search) {
    if (hasTitle(pathname) || isCover(pathname)) return null;
    return (
      <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-line bg-white/95 px-3 backdrop-blur-xl lg:hidden">
        <BackButton />
        {!influencer && <CartButton count={cartCount} onClick={onCart} className="text-ink" />}
      </header>
    );
  }

  const firstName = userProfile?.name?.trim().split(" ")[0];

  return (
    <header className="bg-gradient-to-br from-brand-night via-brand-deep to-brand px-4 pb-4 pt-[calc(12px+env(safe-area-inset-top))] text-white lg:hidden">
      {home && (
        <div className="mb-3 flex items-center gap-1">
          <div className="min-w-0 flex-1">
            <p className="text-xs text-white/70">{firstName ? "Welcome back" : "Markettoll"}</p>
            <p className="truncate text-xl font-black tracking-tight">{firstName || "Find your next deal"}</p>
          </div>
          <a
            href={liveUrl}
            target="_blank"
            rel="noreferrer"
            className="mr-1 flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-xs font-bold text-sale"
          >
            <span className="h-2 w-2 animate-pulse rounded-full bg-sale motion-reduce:animate-none" />
            Live
          </a>
          {user?.token ? (
            <>
              <button type="button" onClick={() => setBell(true)} aria-label="Notifications" className={round}>
                <FiBell />
              </button>
              <CartButton count={cartCount} onClick={onCart} />
            </>
          ) : (
            <Link to="/login" className="rounded-full bg-white/15 px-4 py-2 text-sm font-bold">
              Log in
            </Link>
          )}
        </div>
      )}

      <div className="flex items-center gap-2">
        {search && <BackButton to="/" />}
        <form
          role="search"
          onSubmit={(e) => {
            document.activeElement?.blur();
            onSearch(e);
          }}
          className="flex h-12 min-w-0 flex-1 items-center gap-2 rounded-full bg-white px-4 text-ink"
        >
          <FiSearch className="shrink-0 text-lg text-muted" />
          <input
            type="search"
            enterKeyHint="search"
            aria-label="Search"
            placeholder="Search products and services"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onFocus={() => setFocused(true)}
            onBlur={() => setTimeout(() => setFocused(false), 200)}
            className="min-w-0 flex-1 bg-transparent outline-none [&::-webkit-search-cancel-button]:hidden"
          />
          {searchQuery && (
            <button
              type="button"
              aria-label="Clear search"
              onClick={() => {
                setSearchQuery("");
                navigate("/");
              }}
              className="grid h-8 w-8 shrink-0 place-items-center rounded-full text-muted"
            >
              <FiX />
            </button>
          )}
        </form>
      </div>

      {focused && (searchQuery || searchHistory.length > 0) && (
        <ul className="mt-2 max-h-64 overflow-y-auto rounded-3xl bg-white p-2 text-ink shadow-float">
          {searchHistory.map((item, index) => (
            <li key={index}>
              <button type="button" className="menu-item" onClick={() => onPickHistory(item)}>
                <FiClock className="shrink-0 text-muted" />
                <span className="truncate">{item}</span>
              </button>
            </li>
          ))}
          {!searchHistory.length && (
            <li className="px-4 py-4 text-center text-sm text-muted">No suggestions found</li>
          )}
        </ul>
      )}

      <Modal open={bell} onClose={() => setBell(false)} title="Notifications">
        {notifications?.length ? (
          <ul className="divide-y divide-line">
            {notifications.map((note, index) => (
              <li key={index} className="flex items-start gap-3 py-3">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-brand-soft text-brand-deep">
                  <FiBell />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-bold">{note?.title}</span>
                  <span className="block text-sm text-muted">{note?.body}</span>
                </span>
                <span className="shrink-0 text-xs text-muted">
                  {new Date(note?.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric" })}
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="py-8 text-center text-muted">No notifications yet.</p>
        )}
      </Modal>
    </header>
  );
};

export default MobileHeader;
