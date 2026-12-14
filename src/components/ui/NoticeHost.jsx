import { useEffect, useRef, useState } from "react";
import { toast } from "react-toastify";
import { FiAlertTriangle, FiCheck, FiInfo, FiX } from "react-icons/fi";

const KINDS = {
  success: [FiCheck, "Done", "bg-emerald-600"],
  error: [FiX, "Something's not right", "bg-sale"],
  warning: [FiAlertTriangle, "Before you continue", "bg-amber-600"],
  info: [FiInfo, "Good to know", "bg-brand"],
};

// Every screen already reports through `toast.success(...)` and friends; those
// now open a dialog. Calls made before the host is on screen wait in `waiting`.
let show = null;
const waiting = [];
const send = (kind) => (message) => {
  // Some calls hand over the whole response body or error; show the sentence in it.
  const text = typeof message === "string" ? message : message?.message;
  const notice = { kind, message: text || "Something went wrong." };
  if (show) show(notice);
  else waiting.push(notice);
};
toast.success = send("success");
toast.error = send("error");
toast.info = send("info");
toast.warn = send("warning");
toast.warning = toast.warn;

const Notice = ({ kind, message, onClose }) => {
  const ref = useRef(null);
  const [Icon, title, tone] = KINDS[kind];

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog.open) dialog.showModal();
    // Good news goes away by itself; anything else waits to be read.
    if (kind !== "success") return undefined;
    const timer = setTimeout(onClose, 2600);
    return () => clearTimeout(timer);
  }, []);

  return (
    <dialog
      ref={ref}
      role="alertdialog"
      aria-labelledby="notice-title"
      aria-describedby="notice-text"
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => e.target === ref.current && onClose()}
      className="notice !m-auto w-[calc(100%-3rem)] max-w-xs rounded-[32px] bg-white text-center text-ink shadow-float"
    >
      <div className="flex flex-col items-center p-6">
        <span className={`grid h-16 w-16 place-items-center rounded-full text-3xl text-white ring-8 ring-canvas ${tone}`}>
          <Icon />
        </span>
        <h2 id="notice-title" className="mt-5 text-xl font-black tracking-tight">
          {title}
        </h2>
        <p id="notice-text" className="mt-1 text-sm text-muted [overflow-wrap:anywhere]">
          {message}
        </p>
        <button type="button" autoFocus onClick={onClose} className="btn-primary mt-5 w-full !py-3">
          {kind === "success" ? "Continue" : "OK"}
        </button>
      </div>
    </dialog>
  );
};

/** Shows one message at a time, in the order they arrived. */
const NoticeHost = () => {
  const [queue, setQueue] = useState([]);
  const count = useRef(0);

  useEffect(() => {
    show = (notice) =>
      setQueue((list) =>
        // Several requests failing the same way only need saying once.
        list.some((n) => n.kind === notice.kind && n.message === notice.message)
          ? list
          : [...list, { ...notice, id: (count.current += 1) }]
      );
    waiting.splice(0).forEach(show);
    return () => {
      show = null;
    };
  }, []);

  const current = queue[0];
  if (!current) return null;

  return (
    <Notice key={current.id} {...current} onClose={() => setQueue((list) => list.filter((n) => n.id !== current.id))} />
  );
};

export default NoticeHost;
