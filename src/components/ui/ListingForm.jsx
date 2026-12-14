import { useContext, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { FiCheck, FiImage, FiPlus, FiStar, FiX } from "react-icons/fi";
import { AuthContext } from "../../context/authContext";
import Tabs from "./Tabs";
import { cleanPrice } from "./listingInput";

/** Object URLs for picked files, released when the list changes. */
export const useFileUrls = (files) => {
  const urls = useMemo(() => files.map((file) => URL.createObjectURL(file)), [files]);
  useEffect(() => () => urls.forEach(URL.revokeObjectURL), [urls]);
  return urls;
};

/** Product, service and job share one switcher. */
const KindSwitch = ({ kind }) => {
  const navigate = useNavigate();
  const { userProfile } = useContext(AuthContext);

  const change = (key) => {
    if (key === kind) return;
    // Products need a connected bank account, as on the "What will you sell?" page.
    if (key === "product" && !userProfile?.stripeConnectedAccount?.id) {
      toast.warn("Add Your Bank Account First");
      navigate("/settings/payment", { state: { from: "/add-service-or-product" } });
      return;
    }
    navigate(`/add-${key}`, { replace: true });
  };

  return (
    <Tabs
      label="What are you listing?"
      value={kind}
      onChange={change}
      items={[
        { key: "product", label: "Product" },
        { key: "service", label: "Service" },
        { key: "job", label: "Job" },
      ]}
    />
  );
};

/** Sections on the left; live preview, checklist and actions stay in view on the right. */
export const ListingForm = ({ kind, onSubmit, preview, checklist, submitLabel, children }) => {
  const navigate = useNavigate();
  const done = checklist.filter(([, ok]) => ok).length;

  return (
    <div className="shell py-3 lg:py-5">
      <KindSwitch kind={kind} />
      <form onSubmit={onSubmit} noValidate className="mt-4 grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_304px]">
        <div className="min-w-0 space-y-4">{children}</div>

        <aside className="space-y-4 lg:sticky lg:top-24">
          {preview}
          <div className="surface p-4">
            <p className="flex items-baseline justify-between text-sm font-bold">
              Ready to review{" "}
              <span className="text-muted">
                {done} of {checklist.length}
              </span>
            </p>
            <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-line">
              <div
                className="h-full rounded-full bg-gradient-to-r from-brand to-brand-deep transition-all duration-500"
                style={{ width: `${(done / checklist.length) * 100}%` }}
              />
            </div>
            <div className="action-bar lg:mt-4">
              <button type="submit" className="btn-primary w-full !py-3">
                {submitLabel}
              </button>
            </div>
            <ul className="mt-4 space-y-2">
              {checklist.map(([label, ok]) => (
                <li key={label} className={`flex items-center gap-2.5 text-sm ${ok ? "text-ink" : "text-muted"}`}>
                  <span
                    className={`grid h-5 w-5 shrink-0 place-items-center rounded-full text-xs transition ${
                      ok ? "bg-brand text-white" : "border-2 border-line"
                    }`}
                  >
                    {ok && <FiCheck />}
                  </span>
                  {label}
                </li>
              ))}
            </ul>
            <button type="button" onClick={() => navigate(-1)} className="btn mt-1 w-full text-muted hover:bg-canvas max-lg:hidden">
              Cancel
            </button>
          </div>
        </aside>
      </form>
    </div>
  );
};

export const Section = ({ title, hint, children }) => (
  <section className="surface p-5">
    <div className="mb-4 flex flex-wrap items-baseline justify-between gap-x-4">
      <h2 className="text-lg font-bold tracking-tight">{title}</h2>
      {hint && <p className="text-sm text-muted">{hint}</p>}
    </div>
    <div className="space-y-4">{children}</div>
  </section>
);

export const Field = ({ label, htmlFor, optional, aside, children }) => (
  <div className="min-w-0">
    <div className="mb-1.5 flex items-baseline justify-between gap-3">
      <label htmlFor={htmlFor} className="text-sm font-bold">
        {label}
        {optional && <span className="ml-1.5 font-medium text-muted">optional</span>}
      </label>
      {aside && <span className="text-xs text-muted">{aside}</span>}
    </div>
    {children}
  </div>
);

/** One click instead of a dropdown, for a handful of choices. */
export const Chips = ({ label, options, value, onChange, clearable }) => (
  <div role="group" aria-label={label} className="flex flex-wrap gap-2">
    {options.map((option) => (
      <button
        key={option}
        type="button"
        aria-pressed={value === option}
        onClick={() => onChange(clearable && value === option ? "" : option)}
        className={`chip ${value === option ? "chip-active" : ""}`}
      >
        {option}
      </button>
    ))}
  </div>
);

export const MoneyInput = ({ id, value, onChange }) => (
  <div className="relative">
    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-sm font-bold text-muted">$</span>
    <input
      id={id}
      type="text"
      inputMode="decimal"
      placeholder="0.00"
      value={value}
      onChange={(e) => onChange(cleanPrice(e.target.value))}
      className="field !pl-8"
    />
  </div>
);

const MAX_PHOTOS = 5;

/** Drop or pick up to five photos and tap the star to choose the cover. */
export const PhotoPicker = ({ images, setImages, cover, setCover }) => {
  const urls = useFileUrls(images);
  const [over, setOver] = useState(false);

  const add = (list) => {
    const files = Array.from(list).filter((file) => file.type.startsWith("image/"));
    if (!files.length) return;
    if (images.length + files.length > MAX_PHOTOS) {
      toast.error("You can only upload up to 5 images.");
      return;
    }
    setImages([...images, ...files]);
    if (typeof cover !== "number") setCover(0);
  };

  const remove = (index) => {
    const next = images.filter((_, i) => i !== index);
    setImages(next);
    if (!next.length) setCover("");
    else if (cover === index) setCover(0);
    else if (cover > index) setCover(cover - 1);
  };

  return (
    <div
      onDragOver={(e) => {
        e.preventDefault();
        setOver(true);
      }}
      onDragLeave={() => setOver(false)}
      onDrop={(e) => {
        e.preventDefault();
        setOver(false);
        add(e.dataTransfer.files);
      }}
      className="grid grid-cols-3 gap-3 sm:grid-cols-5"
    >
      {images.map((image, index) => (
        <figure
          key={urls[index]}
          className={`relative aspect-square overflow-hidden rounded-2xl ring-2 ring-offset-2 ${
            cover === index ? "ring-brand" : "ring-transparent"
          }`}
        >
          <img src={urls[index]} alt={`Photo ${index + 1}`} className="h-full w-full object-cover" />
          <button
            type="button"
            onClick={() => remove(index)}
            aria-label={`Remove photo ${index + 1}`}
            className="glass absolute right-1.5 top-1.5 grid h-7 w-7 place-items-center rounded-full text-ink hover:text-sale"
          >
            <FiX />
          </button>
          <button
            type="button"
            onClick={() => setCover(index)}
            aria-pressed={cover === index}
            className={`absolute bottom-1.5 left-1.5 flex items-center gap-1 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-bold ${
              cover === index ? "bg-brand-deep text-white" : "glass text-ink"
            }`}
          >
            <FiStar /> {cover === index ? "Cover" : "Set cover"}
          </button>
        </figure>
      ))}
      {Array.from({ length: MAX_PHOTOS - images.length }, (_, i) => (
        <label
          key={`empty-${i}`}
          className={`grid aspect-square cursor-pointer place-items-center rounded-2xl border-2 border-dashed text-center transition focus-within:border-brand hover:border-brand hover:bg-brand-soft ${
            over ? "border-brand bg-brand-soft" : "border-line"
          }`}
        >
          {i === 0 ? (
            <span className="text-sm font-bold text-brand-deep">
              <FiPlus className="mx-auto mb-1 text-2xl" />
              Add photos
            </span>
          ) : (
            <FiImage className="text-xl text-muted/50" />
          )}
          <input
            type="file"
            accept="image/*"
            multiple
            className="sr-only"
            onChange={(e) => {
              add(e.target.files);
              e.target.value = "";
            }}
          />
        </label>
      ))}
    </div>
  );
};

/** Frames the real listing card as a preview; nothing in it can be clicked. */
export const CardPreview = ({ children }) => (
  <div>
    <p className="mb-2 text-sm font-bold text-muted">How it will look</p>
    <div ref={(node) => node && (node.inert = true)} className="w-full">
      {children}
    </div>
  </div>
);
