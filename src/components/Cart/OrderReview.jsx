import { useContext } from "react";
import { FiCreditCard, FiMapPin, FiPocket } from "react-icons/fi";
import { CartProductContext } from "../../context/cartProductContext";
import { AuthContext } from "../../context/authContext";
import { PageBack } from "../ui/PageHeader";
import { money } from "../ui/listing";
import { linePrice, lineImage } from "./pricing";

const Detail = ({ icon: Icon, label, children }) => (
  <div className="surface flex items-start gap-4 p-5">
    <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-brand-soft text-lg text-brand-deep">
      <Icon />
    </span>
    <div className="min-w-0">
      <p className="text-sm text-muted">{label}</p>
      <p className="font-bold">{children}</p>
    </div>
  </div>
);

const Items = ({ title, list }) =>
  list?.length > 0 && (
    <section className="surface p-5">
      <h3 className="mb-2 text-base font-bold">{title}</h3>
      <ul className="divide-y divide-line">
        {list.map((item, index) => {
          const { hasDiscount, original, final } = linePrice(item);
          return (
            <li key={index} className="flex items-center gap-4 py-3">
              <img src={lineImage(item)} alt="" className="h-16 w-16 shrink-0 rounded-2xl object-cover" />
              <div className="min-w-0 flex-1">
                <p className="truncate font-bold">{item?.product?.name}</p>
                <p className="text-sm text-muted">Quantity {item?.quantity || 1}</p>
              </div>
              <div className="text-right">
                <p className={`text-lg font-black ${hasDiscount ? "text-sale" : "text-ink"}`}>${money(final)}</p>
                {hasDiscount && <p className="text-xs text-muted line-through">${money(original)}</p>}
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );

const OrderReview = ({ onclick, isAnyProductToDeliver, cartProducts }) => {
  const { data } = useContext(CartProductContext);
  const { userProfile } = useContext(AuthContext);
  const address = data?.deliveryAddress;
  const byCard = data?.paymentMethod === "Card";

  return (
    <div className="space-y-4">
      <PageBack onClick={onclick} />
      <h2 className="section-title">Review your order</h2>
      <div className="grid gap-4 md:grid-cols-2">
        {isAnyProductToDeliver && (
          <Detail icon={FiMapPin} label="Delivery address">
            {[address?.apartment_suite, address?.streetAddress, address?.city, address?.state, address?.country, address?.zipCode]
              .filter(Boolean)
              .join(", ")}
          </Detail>
        )}
        <Detail icon={byCard ? FiCreditCard : FiPocket} label="Payment method">
          {byCard ? `Card ending ${userProfile?.stripeCustomer?.paymentMethod?.last4 || ""}` : "Wallet"}
        </Detail>
      </div>
      <Items title="Delivery" list={cartProducts?.filter((p) => p?.fulfillmentMethod?.delivery === true)} />
      <Items title="Self pickup" list={cartProducts?.filter((p) => p?.fulfillmentMethod?.selfPickup === true)} />
    </div>
  );
};

export default OrderReview;
