import { useState } from "react";
import { Link } from "react-router-dom";
import { FiCheck, FiChevronRight, FiEye, FiEyeOff } from "react-icons/fi";
import Modal from "../ui/Modal";

/** A titled block on a settings page. */
export const Panel = ({ title, text, action, children, className = "" }) => (
  <section className={`surface p-4 sm:p-6 ${className}`}>
    {title && (
      <header className="mb-4 flex items-start justify-between gap-3">
        <div>
          <h2 className="section-title">{title}</h2>
          {text && <p className="mt-0.5 text-sm text-muted">{text}</p>}
        </div>
        {action}
      </header>
    )}
    {children}
  </section>
);

export const Field = ({ label, error, className = "", ...props }) => (
  <label className="block text-sm font-bold">
    {label}
    <input className={`field mt-1.5 font-normal disabled:bg-canvas disabled:text-muted ${className}`} {...props} />
    {error && <span className="mt-1 block text-xs font-medium text-sale">{error}</span>}
  </label>
);

export const PasswordField = ({ label, error, ...props }) => {
  const [visible, setVisible] = useState(false);
  return (
    <label className="block text-sm font-bold">
      {label}
      <span className="relative mt-1.5 block">
        <input type={visible ? "text" : "password"} className="field !pr-12 font-normal" {...props} />
        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            setVisible(!visible);
          }}
          aria-label={visible ? "Hide password" : "Show password"}
          className="absolute right-2 top-1/2 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-full text-muted"
        >
          {visible ? <FiEye /> : <FiEyeOff />}
        </button>
      </span>
      {error && <span className="mt-1 block text-xs font-medium text-sale">{error}</span>}
    </label>
  );
};

export const Toggle = ({ label, checked, onChange }) => (
  <label className="relative inline-flex shrink-0 cursor-pointer items-center">
    <input type="checkbox" role="switch" aria-label={label} checked={Boolean(checked)} onChange={onChange} className="peer sr-only" />
    <span className="h-7 w-12 rounded-full bg-line transition-colors after:absolute after:left-1 after:top-1 after:h-5 after:w-5 after:rounded-full after:bg-white after:shadow after:transition-transform after:content-[''] peer-checked:bg-brand peer-checked:after:translate-x-5 peer-focus-visible:ring-2 peer-focus-visible:ring-brand-deep peer-focus-visible:ring-offset-2" />
  </label>
);

/** A row that leads somewhere or opens something. */
export const ActionRow = ({ Icon, title, text, to, onClick, disabled }) => {
  const inner = (
    <>
      <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-brand-soft text-xl text-brand-deep">
        <Icon />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block font-bold">{title}</span>
        {text && <span className="block text-sm text-muted">{text}</span>}
      </span>
      {!disabled && <FiChevronRight className="shrink-0 text-muted" />}
    </>
  );
  const className = "surface flex w-full items-center gap-4 p-4 text-left transition enabled:hover:border-brand/60";
  return to ? (
    <Link to={to} className={`${className} hover:border-brand/60`}>
      {inner}
    </Link>
  ) : (
    <button type="button" onClick={onClick} disabled={disabled} className={className}>
      {inner}
    </button>
  );
};

export const SuccessDialog = ({ open, onClose, title, text }) => (
  <Modal open={Boolean(open)} onClose={onClose} title={title} className="max-w-sm">
    <div className="text-center">
      <span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-gradient-to-br from-brand to-brand-deep text-3xl text-white">
        <FiCheck />
      </span>
      {text && <p className="mt-4 text-muted">{text}</p>}
      <button type="button" onClick={onClose} className="btn-primary mt-5 w-full">
        Done
      </button>
    </div>
  </Modal>
);
