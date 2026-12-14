import { createContext, useContext, useEffect, useRef, useState } from "react";
import { matchPath, useLocation } from "react-router-dom";
import {
  FiBox,
  FiCreditCard,
  FiGrid,
  FiHeart,
  FiPackage,
  FiPlusCircle,
  FiSettings,
  FiShoppingCart,
  FiStar,
  FiTrendingUp,
} from "react-icons/fi";
import Hero from "./Hero";
import { PAGES } from "./pages";

const BackOverride = createContext(null);

export const PageBackProvider = ({ children }) => {
  const [handler, setHandler] = useState(null);
  return <BackOverride.Provider value={{ handler, setHandler }}>{children}</BackOverride.Provider>;
};

/** Lets a multi-step page decide what the header's back button does. */
export const PageBack = ({ onClick }) => {
  const context = useContext(BackOverride);
  const latest = useRef(onClick);
  latest.current = onClick;

  useEffect(() => {
    context?.setHandler(() => () => latest.current?.());
    return () => context?.setHandler(null);
  }, []);

  return null;
};

const ICONS = [
  ["/order", FiPackage],
  ["/account/my-wallet", FiCreditCard],
  ["/account/my-listings", FiBox],
  ["/account/subscriptions", FiStar],
  ["/subscriptions", FiStar],
  ["/favourites", FiHeart],
  ["/settings", FiSettings],
  ["/cart", FiShoppingCart],
  ["/add-", FiPlusCircle],
  ["/home/categories", FiGrid],
  ["/affiliate", FiTrendingUp],
];

const PageHeader = () => {
  const { pathname } = useLocation();
  const context = useContext(BackOverride);
  const page = PAGES.find(([path]) => matchPath(path, pathname))?.[1];
  if (!page || page.bare) return null;

  return (
    <Hero
      title={page.title}
      subtitle={page.subtitle}
      Icon={ICONS.find(([prefix]) => pathname.startsWith(prefix))?.[1]}
      back={page.parent}
      onBack={context?.handler || undefined}
      className={page.cover ? "max-lg:hidden" : ""}
    />
  );
};

export default PageHeader;
