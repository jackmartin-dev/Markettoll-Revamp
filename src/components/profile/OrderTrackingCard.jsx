import { Link } from "react-router-dom";
import { FiCheck, FiChevronRight, FiPackage } from "react-icons/fi";
import { STATUS_STYLES } from "./orderTrackingUtils";
import { money } from "../ui/listing";

const STEPS = ["Processing", "Shipped", "Out for Delivery", "Delivered"];

export const Progress = ({ status }) => {
  const reached = STEPS.indexOf(status);
  return (
    <ol className="flex" aria-label={`Order status: ${status}`}>
      {STEPS.map((step, i) => (
        <li key={step} className="relative flex flex-1 flex-col items-center gap-1.5">
          {i > 0 && (
            <span className={`absolute right-1/2 top-3 h-0.5 w-full ${i <= reached ? "bg-brand" : "bg-line"}`} />
          )}
          <span
            className={`relative z-10 grid h-6 w-6 place-items-center rounded-full text-xs ${
              i <= reached ? "bg-brand text-white" : "border-2 border-line bg-white"
            }`}
          >
            {i <= reached && <FiCheck />}
          </span>
          <span className={`text-center text-xs ${i === reached ? "font-bold text-ink" : "text-muted"}`}>{step}</span>
        </li>
      ))}
    </ol>
  );
};

const OrderTrackingCard = ({ status, products = [], onViewOrderDetails, orderIdNumber }) => {
  const styles = STATUS_STYLES[status] || STATUS_STYLES.Processing;

  return (
    <article className="overflow-hidden rounded-3xl border border-line bg-white transition hover:border-brand/50 hover:shadow-lift">
      <header className="flex flex-wrap items-center justify-between gap-3 bg-canvas px-5 py-4">
        <div className="flex flex-wrap items-center gap-3">
          <h3 className="text-base font-bold">Order #{orderIdNumber}</h3>
          <span className={`rounded-full px-3 py-1 text-xs font-bold ${styles.bg} ${styles.text}`}>{status}</span>
          <span className="text-sm text-muted">
            {products.length} {products.length === 1 ? "item" : "items"}
          </span>
        </div>
        <button type="button" onClick={onViewOrderDetails} className="btn-primary !py-2">
          Order details <FiChevronRight />
        </button>
      </header>

      <div className="grid gap-x-8 gap-y-4 p-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,420px)] lg:items-center">
        {products.length > 0 ? (
          <ul className="space-y-3">
            {products.map((product, index) => (
              <li key={product?.id || index} className="flex items-center gap-4">
                {product?.image ? (
                  <img src={product.image} alt="" className="h-16 w-16 shrink-0 rounded-2xl bg-canvas object-cover" />
                ) : (
                  <span className="grid h-16 w-16 shrink-0 place-items-center rounded-2xl bg-canvas text-xl text-muted">
                    <FiPackage />
                  </span>
                )}
                <div className="min-w-0">
                  {product?.id ? (
                    <Link to={`/products/${product.id}`} className="block truncate font-bold hover:text-brand-deep">
                      {product?.name}
                    </Link>
                  ) : (
                    <p className="truncate font-bold">{product?.name}</p>
                  )}
                  <p className="text-sm text-muted">
                    <span className="mr-3 font-bold text-brand-deep">${money(product?.price ?? 0)}</span>
                    {product?.fulfillmentLabel}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-muted">No products in this order.</p>
        )}
        <Progress status={status} />
      </div>
    </article>
  );
};

export default OrderTrackingCard;
