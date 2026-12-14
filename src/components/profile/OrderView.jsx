import { Link } from "react-router-dom";
import {
  FiCreditCard,
  FiImage,
  FiMapPin,
  FiMessageCircle,
  FiPackage,
  FiPhone,
  FiTruck,
  FiUploadCloud,
} from "react-icons/fi";
import { Progress } from "./OrderTrackingCard";
import { money } from "../ui/listing";

const Card = ({ title, children, className = "" }) => (
  <section className={`surface p-4 sm:p-5 ${className}`}>
    {title && <h2 className="section-title mb-3">{title}</h2>}
    {children}
  </section>
);

const Fact = ({ Icon, label, children }) => (
  <div className="flex items-start gap-3">
    <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-brand-soft text-lg text-brand-deep">
      <Icon />
    </span>
    <div className="min-w-0">
      <p className="text-xs text-muted">{label}</p>
      <p className="break-words text-sm font-bold">{children}</p>
    </div>
  </div>
);

const imageOf = (product) =>
  (product?.images?.find((image) => image?.displayImage) || product?.images?.[0])?.url;

/** One seller's (or buyer's) part of the order. */
export const OrderGroup = ({ name, phone, isPickup, products, note, chat, children }) => (
  <Card>
    <header className="mb-3 flex flex-wrap items-center justify-between gap-2">
      <h2 className="min-w-0 truncate text-lg font-black">{name}</h2>
      <span className="tag">
        {isPickup ? <FiPackage /> : <FiTruck />} {isPickup ? "Self pickup" : "Delivery"}
      </span>
    </header>

    <ul className="space-y-3">
      {products.map((item, index) => {
        const product = item?.product || {};
        const image = imageOf(product);
        return (
          <li key={item?._id || product?._id || index} className="flex items-center gap-3">
            {image ? (
              <img src={image} alt="" className="h-16 w-16 shrink-0 rounded-2xl bg-canvas object-cover" />
            ) : (
              <span className="grid h-16 w-16 shrink-0 place-items-center rounded-2xl bg-canvas text-xl text-muted">
                <FiPackage />
              </span>
            )}
            <div className="min-w-0 flex-1">
              <p className="line-clamp-2 break-words font-bold capitalize">{product?.name || "Product"}</p>
              {Number(item?.quantity) > 1 && <p className="text-xs text-muted">Quantity {item.quantity}</p>}
            </div>
            <span className="shrink-0 font-black text-brand-deep">${money(product?.price ?? 0)}</span>
          </li>
        );
      })}
    </ul>

    <p className="mt-4 flex items-start gap-2 rounded-2xl bg-canvas p-3 text-sm">
      <FiMapPin className="mt-0.5 shrink-0 text-brand-deep" />
      <span className="min-w-0 break-words">{note}</span>
    </p>

    <div className="mt-3 flex flex-wrap gap-2">
      {phone && (
        <a href={`tel:${phone}`} className="btn-secondary !py-2 text-sm">
          <FiPhone /> {phone}
        </a>
      )}
      {chat && (
        <Link to="/chats" state={{ data: chat }} className="btn-secondary !py-2 text-sm">
          <FiMessageCircle /> Chat with admin
        </Link>
      )}
      {children}
    </div>
  </Card>
);

/** The shared shape of an order: status on top, items beside the money. */
const OrderView = ({ number, date, status, address, payment, itemCount, subtotal, total, shipment, proof, action, children }) => (
  <div className="space-y-4">
    <section className="overflow-hidden rounded-[28px] border border-line bg-white shadow-card">
      <header className="flex flex-wrap items-center justify-between gap-3 bg-gradient-to-br from-brand-night via-brand-deep to-brand p-5 text-white">
        <div>
          <p className="text-xl font-black tracking-tight">Order #{number}</p>
          {date && <p className="text-sm text-white/75">Placed {date}</p>}
        </div>
        <span className="rounded-full bg-white px-4 py-1.5 text-sm font-black text-brand-deep">{status}</span>
      </header>
      <div className="px-2 py-4 sm:px-5">
        <Progress status={status} />
      </div>
    </section>

    <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,1fr)_320px]">
      <div className="min-w-0 space-y-4">
        <Card className="grid gap-4 sm:grid-cols-2">
          <Fact Icon={FiMapPin} label="Delivery address">
            {address}
          </Fact>
          <Fact Icon={FiCreditCard} label="Paid with">
            {payment}
          </Fact>
        </Card>
        {children}
      </div>

      <div className="space-y-4">
        <Card title="Summary">
          <dl className="space-y-2 text-sm">
            <div className="flex justify-between text-muted">
              <dt>
                Subtotal ({itemCount} {itemCount === 1 ? "item" : "items"})
              </dt>
              <dd>${money(subtotal)}</dd>
            </div>
            <div className="flex items-baseline justify-between border-t border-dashed border-line pt-3">
              <dt className="text-base font-bold">Total</dt>
              <dd className="text-2xl font-black text-brand-deep">${money(total)}</dd>
            </div>
          </dl>
        </Card>

        {shipment && (
          <Card title="Shipment">
            <div className="space-y-3">
              {shipment.shipmentName && (
                <Fact Icon={FiTruck} label="Carrier">
                  {shipment.shipmentName}
                </Fact>
              )}
              {shipment.trackingId && (
                <Fact Icon={FiPackage} label="Tracking number">
                  {shipment.trackingId}
                </Fact>
              )}
              {shipment.shippingProof && (
                <img src={shipment.shippingProof} alt="Shipping receipt" className="h-40 w-full rounded-2xl object-cover" />
              )}
            </div>
          </Card>
        )}

        {proof && (
          <Card title="Proof of delivery">
            <img src={proof} alt="Delivery proof" className="h-40 w-full rounded-2xl object-cover" />
          </Card>
        )}

        {action && <div className="action-bar">{action}</div>}
      </div>
    </div>
  </div>
);

export const UploadBox = ({ preview, hint, accept, onChange }) => (
  <label className="flex min-h-[150px] cursor-pointer flex-col items-center justify-center gap-1 overflow-hidden rounded-3xl border-2 border-dashed border-line bg-canvas/60 text-center transition hover:border-brand">
    {preview ? (
      <img src={preview} alt="Chosen file" className="h-44 w-full object-cover" />
    ) : (
      <>
        <FiUploadCloud className="text-3xl text-brand-deep" />
        <span className="text-sm font-bold text-brand-deep">Upload a photo</span>
        <span className="flex items-center gap-1 text-xs text-muted">
          <FiImage /> {hint}
        </span>
      </>
    )}
    <input type="file" accept={accept} className="sr-only" onChange={onChange} />
  </label>
);

export default OrderView;
