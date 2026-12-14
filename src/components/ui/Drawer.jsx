import { useEffect, useId, useRef } from "react";
import { IoClose } from "react-icons/io5";
import { useSwipeDown } from "./useSwipeDown";

/**
 * Right-hand sheet on a native modal dialog. It stays mounted, so its contents
 * keep their state, and it finishes sliding out before the dialog closes.
 */
const Drawer = ({ open, onClose, title, description, children, footer }) => {
  const ref = useRef(null);
  const pressedBackdrop = useRef(false);
  const titleId = useId();
  const swipe = useSwipeDown(onClose);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;

    if (open) {
      dialog.removeAttribute("data-closing");
      if (!dialog.open) dialog.showModal();
      return;
    }
    if (!dialog.open) return;

    dialog.setAttribute("data-closing", "");
    let cancelled = false;
    // Lets the exit transition play in every browser before leaving the top layer.
    const animations = dialog.getAnimations({ subtree: true });
    Promise.allSettled(animations.map((a) => a.finished)).then(() => {
      if (cancelled) return;
      dialog.removeAttribute("data-closing");
      dialog.close();
    });
    return () => {
      cancelled = true;
    };
  }, [open]);

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      className="drawer"
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onPointerDown={(e) => {
        pressedBackdrop.current = e.target === ref.current;
      }}
      onClick={(e) => {
        if (pressedBackdrop.current && e.target === ref.current) onClose();
      }}
    >
      <div className="flex h-full flex-col">
        <div {...swipe} className="flex touch-none items-start justify-between gap-4 border-b border-line px-6 py-5">
          <div>
            <h2 id={titleId} className="text-2xl font-black tracking-tight">
              {title}
            </h2>
            {description && <p className="mt-1 text-sm text-muted">{description}</p>}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-canvas text-xl text-muted transition hover:bg-line hover:text-ink"
          >
            <IoClose />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto px-6 py-5">{children}</div>
        {footer && <div className="border-t border-line px-6 py-4">{footer}</div>}
      </div>
    </dialog>
  );
};

export default Drawer;
