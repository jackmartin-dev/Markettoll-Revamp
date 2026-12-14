import { useContext } from "react";
import { Link, matchPath, useLocation } from "react-router-dom";
import { FiUser } from "react-icons/fi";
import { AuthContext } from "../../context/authContext";
import { useAccountGroups } from "../profile/accountLinks";

const ACCOUNT_PATHS = ["/account/*", "/order-history/*", "/favourites", "/settings/*", "/manage-discount"];

const Item = ({ Icon, label, value, to, state, href, onClick, danger }) => {
  const { pathname } = useLocation();
  // "/settings" is the notifications page, not a parent of the other settings.
  const active =
    to && (to === "/settings" ? pathname === to : matchPath({ path: to, end: false }, pathname));
  const className = `flex w-full items-center gap-3 rounded-full px-3.5 py-2 text-left text-sm font-bold transition ${
    active
      ? "bg-gradient-to-r from-brand to-brand-deep text-white shadow-lift"
      : danger
        ? "text-sale hover:bg-red-50"
        : "text-ink hover:bg-brand-soft hover:text-brand-deep"
  }`;
  const inner = (
    <>
      <Icon className="shrink-0 text-lg" />
      <span className="flex-1 truncate">{label}</span>
      {value && <span className={`max-w-[40%] truncate text-xs font-medium ${active ? "text-white/80" : "text-muted"}`}>{value}</span>}
    </>
  );

  if (href) {
    return (
      <a href={href} target="_blank" rel="noreferrer" className={className}>
        {inner}
      </a>
    );
  }
  if (to) {
    return (
      <Link to={to} state={state} aria-current={active ? "page" : undefined} className={className}>
        {inner}
      </Link>
    );
  }
  return (
    <button type="button" onClick={onClick} className={className}>
      {inner}
    </button>
  );
};

/** On large screens the account pages share one sidebar with the profile menu in it. */
const AccountShell = ({ children }) => {
  const { pathname } = useLocation();
  const { user, userProfile } = useContext(AuthContext);
  const groups = useAccountGroups();
  const show = user?.token && ACCOUNT_PATHS.some((path) => matchPath(path, pathname));
  if (!show) return children;

  return (
    <div className="lg:shell lg:grid lg:grid-cols-[272px_minmax(0,1fr)] lg:items-start lg:gap-6 lg:py-7">
      <aside className="surface hidden max-h-[calc(100dvh-112px)] overflow-y-auto p-3 lg:sticky lg:top-24 lg:block">
        <Link to="/account/peronal-info" className="mb-2 flex items-center gap-3 rounded-2xl bg-canvas p-3">
          <img
            src={userProfile?.profileImage || "/profile-icon.png"}
            alt=""
            className="h-11 w-11 shrink-0 rounded-full object-cover"
          />
          <span className="min-w-0">
            <span className="block truncate font-black">{userProfile?.name || "My account"}</span>
            <span className="block truncate text-xs text-muted">{userProfile?.email?.value}</span>
          </span>
        </Link>
        <nav aria-label="Account" className="space-y-3">
          <Item Icon={FiUser} label="My profile" to="/account/peronal-info" />
          {groups.map(([title, rows]) => (
            <div key={title}>
              <p className="px-3.5 pb-1 text-xs font-bold text-muted">{title}</p>
              {rows.map((row) => (
                <Item key={row.label} {...row} />
              ))}
            </div>
          ))}
        </nav>
      </aside>
      <div className="min-w-0 lg:[&_.shell]:!px-0 lg:[&_.shell]:!py-0">{children}</div>
    </div>
  );
};

export default AccountShell;
