import { useLayoutEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { leaveGhost } from "./exitGhost";

/** Backdrop for the app's custom dialogs, with a smooth entrance and exit. */
const Overlay = ({ className = "", children, ...props }) => {
  const ref = useRef(null);

  useLayoutEffect(() => {
    const node = ref.current;
    return () => queueMicrotask(() => !node.isConnected && leaveGhost(node));
  }, []);

  // On <body>, so no ancestor can clip it or become its containing block.
  return createPortal(
    <div ref={ref} className={`overlay ${className}`} {...props}>
      {children}
    </div>,
    document.body
  );
};

export default Overlay;
