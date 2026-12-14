import { Link } from "react-router-dom";
import { FiEdit2 } from "react-icons/fi";
import ProductGallery from "../ProductDetailPage/ProductGallery";
import ButtonLoader from "../Global/ButtonLoader";
import Modal from "./Modal";
import { useFileUrls } from "./ListingForm";
import { money } from "./listing";

export const PublishActions = ({ label, onPublish, onEdit, loading }) => (
  <div className="action-bar lg:space-y-2">
    <button type="button" onClick={onPublish} disabled={loading} className="btn-primary w-full !py-3">
      {loading ? <ButtonLoader /> : label}
    </button>
    <button type="button" onClick={onEdit} disabled={loading} className="btn-secondary w-full !py-3 max-lg:order-first max-lg:!w-auto max-lg:shrink-0">
      <FiEdit2 /> Keep editing
    </button>
  </div>
);

/** A product or service as buyers will see it, with publish actions kept in view. */
const ReviewLayout = ({ files, cover, name, price, tags, description, facts, publishLabel, onPublish, onEdit, loading }) => {
  const urls = useFileUrls(files);
  const images = urls.map((url, i) => ({ url, displayImage: i === cover }));

  return (
    <div className="shell py-5">
      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_420px]">
        <div className="min-w-0 space-y-5">
          <section className="surface p-4">
            <ProductGallery images={images} name={name} />
          </section>
          <section className="surface p-6">
            <h2 className="section-title mb-3">Description</h2>
            <p className="max-w-[75ch] whitespace-pre-line break-words leading-relaxed text-ink/80">{description}</p>
          </section>
        </div>

        <aside className="surface space-y-5 p-6 lg:sticky lg:top-24">
          <div>
            <div className="flex flex-wrap gap-2">
              {tags.filter(Boolean).map((tag) => (
                <span key={tag} className="tag">
                  {tag}
                </span>
              ))}
            </div>
            <h2 className="mt-3 break-words text-2xl font-black leading-tight tracking-tight">{name}</h2>
            <p className="mt-2 text-3xl font-black text-brand-deep">${money(price)}</p>
          </div>

          <dl className="divide-y divide-line border-y border-line">
            {facts
              .filter(([, , value]) => value)
              .map(([Icon, label, value]) => (
                <div key={label} className="flex items-center gap-3 py-3">
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-brand-soft text-brand-deep">
                    <Icon />
                  </span>
                  <div className="min-w-0">
                    <dt className="text-xs text-muted">{label}</dt>
                    <dd className="break-words text-sm font-bold">{value}</dd>
                  </div>
                </div>
              ))}
          </dl>

          <PublishActions label={publishLabel} onPublish={onPublish} onEdit={onEdit} loading={loading} />
        </aside>
      </div>
    </div>
  );
};

export default ReviewLayout;

export const NoPostingsModal = ({ open, onClose }) => (
  <Modal
    open={open}
    onClose={onClose}
    title="You have no postings left"
    description="Get a new subscription plan to keep listing."
    className="max-w-sm"
  >
    <div className="flex gap-2">
      <button type="button" onClick={onClose} className="btn-secondary flex-1">
        Not now
      </button>
      <Link to="/account/subscriptions" className="btn-primary flex-1">
        See plans
      </Link>
    </div>
  </Modal>
);
