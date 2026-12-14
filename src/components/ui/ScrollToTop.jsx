import { useLayoutEffect } from "react";
import { useLocation } from "react-router-dom";

/** Every new page starts at the top, before it is painted. */
const ScrollToTop = () => {
  const { pathname } = useLocation();

  useLayoutEffect(() => {
    // "instant" overrides the global smooth scrolling.
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  }, [pathname]);

  return null;
};

export default ScrollToTop;
