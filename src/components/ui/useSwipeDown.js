import { useRef } from "react";

/** Pull a sheet's header downwards to dismiss it, as in a phone app. */
export const useSwipeDown = (onDismiss) => {
  const start = useRef(null);
  return {
    onTouchStart: (e) => {
      start.current = e.touches[0].clientY;
    },
    onTouchEnd: (e) => {
      if (start.current !== null && e.changedTouches[0].clientY - start.current > 70) onDismiss();
      start.current = null;
    },
  };
};
