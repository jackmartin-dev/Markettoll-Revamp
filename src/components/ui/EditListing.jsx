import { FiLock } from "react-icons/fi";
import ButtonLoader from "../Global/ButtonLoader";
import { Section } from "./ListingForm";

/** Same frame as the new-listing forms: sections on the left, preview and save on the right. */
export const EditListing = ({ onSubmit, saving, onCancel, preview, children }) => (
  <div className="shell py-3 lg:py-6">
    <form onSubmit={onSubmit} noValidate className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_304px]">
      <div className="min-w-0 space-y-4">{children}</div>
      <aside className="space-y-4 lg:sticky lg:top-24">
        {preview}
        <div className="action-bar lg:space-y-2">
          <button type="submit" disabled={saving} className="btn-primary w-full !py-3">
            {saving ? <ButtonLoader /> : "Save changes"}
          </button>
          <button type="button" onClick={onCancel} className="btn w-full text-muted hover:bg-white max-lg:hidden">
            Cancel
          </button>
        </div>
      </aside>
    </form>
  </div>
);

export const Photos = ({ images = [] }) => (
  <Section title="Photos">
    <ul className="scrollbar-hide -m-1 flex gap-3 overflow-x-auto p-1">
      {images.map((image, index) => (
        <li key={image._id || image.url || index} className="relative h-28 w-28 shrink-0 overflow-hidden rounded-3xl bg-canvas sm:h-36 sm:w-36">
          <img src={image.url} alt={`Photo ${index + 1}`} className="h-full w-full object-cover" />
          {image.displayImage && (
            <span className="absolute bottom-2 left-2 rounded-full bg-brand-deep px-2.5 py-1 text-xs font-bold text-white">
              Cover
            </span>
          )}
        </li>
      ))}
    </ul>
  </Section>
);

/** Details that are shown but cannot be edited, so they read as text rather than as dead inputs. */
export const Locked = ({ title, rows }) => (
  <section className="surface p-5">
    <h2 className="flex items-center justify-between gap-3 text-lg font-bold tracking-tight">
      {title} <FiLock aria-label="Cannot be changed" className="shrink-0 text-base text-muted" />
    </h2>
    <dl className="mt-2 divide-y divide-line">
      {rows.map(([label, value]) => (
        <div key={label} className="py-3 last:pb-0">
          <dt className="text-xs text-muted">{label}</dt>
          <dd className="mt-0.5 whitespace-pre-line text-sm font-medium [overflow-wrap:anywhere]">{value || "Not added"}</dd>
        </div>
      ))}
    </dl>
  </section>
);
