import { useEffect, useId, useLayoutEffect, useRef } from "react";
import { IoClose } from "react-icons/io5";
import { useSwipeDown } from "./useSwipeDown";
import { leaveGhost } from "./exitGhost";

/**
 * Native modal dialog. Esc, focus containment and focus return come from the
 * browser; clicking the backdrop closes it too.
 */
const Modal = ({ open, onClose, title, description, children, className = "max-w-md" }) => {
  const ref = useRef(null);
  const pressedBackdrop = useRef(false);
  const titleId = useId();
  const swipe = useSwipeDown(onClose);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  useLayoutEffect(() => {
    if (!open) return;
    const dialog = ref.current;
    const ghost = () =>
      leaveGhost(dialog, (node) => {
        const backdrop = document.createElement("div");
        backdrop.className = "overlay fixed inset-0 z-[100] flex items-center justify-center";
        const panel = document.createElement("div");
        panel.className = `w-[calc(100%-2rem)] rounded-3xl bg-white text-ink shadow-float ${className}`;
        panel.innerHTML = node.innerHTML;
        backdrop.appendChild(panel);
        return backdrop;
      });
    return () => queueMicrotask(() => !dialog.isConnected && ghost());
  }, [open]);

  if (!open) return null;

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onPointerDown={(e) => {
        pressedBackdrop.current = e.target === ref.current;
      }}
      onClick={(e) => {
        e.stopPropagation();
        if (pressedBackdrop.current && e.target === ref.current) onClose();
      }}
      className={`!m-auto w-[calc(100%-2rem)] rounded-3xl bg-white text-ink shadow-float ${className}`}
    >
      <div className="max-h-[85vh] overflow-y-auto p-6">
        <div {...swipe} className="mb-5 flex touch-none items-start justify-between gap-4">
          <div>
            <h2 id={titleId} className="text-xl font-bold tracking-tight">
              {title}
            </h2>
            {description && <p className="mt-1 text-sm text-muted">{description}</p>}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-canvas text-lg text-muted transition hover:bg-line hover:text-ink"
          >
            <IoClose />
          </button>
        </div>
        {children}
      </div>
    </dialog>
  );
};

export default Modal;
