import { useEffect } from "react";

/**
 * Tells every `[data-recede]` element how far the page has scrolled over it, as
 * `--p` from 0 to 1. The styles use it to dim and zoom out what is behind.
 */
export const useRecede = () => {
  useEffect(() => {
    let frame = 0;
    const paint = () => {
      frame = 0;
      document.querySelectorAll("[data-recede]").forEach((node) => {
        const progress = Math.min(1, Math.max(0, window.scrollY / (node.offsetHeight || 1)));
        node.style.setProperty("--p", progress.toFixed(3));
      });
    };
    const ask = () => {
      if (!frame) frame = requestAnimationFrame(paint);
    };
    window.addEventListener("scroll", ask, { passive: true });
    ask();
    return () => {
      window.removeEventListener("scroll", ask);
      cancelAnimationFrame(frame);
    };
  }, []);
};
