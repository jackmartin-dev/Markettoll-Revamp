import { useContext, useState } from "react";
import { FiMapPin, FiPlus } from "react-icons/fi";
import { AuthContext } from "../../context/authContext";
import { CartProductContext } from "../../context/cartProductContext";
import AddDeliveryAddressModal from "./AddDeliveryAddressModal";
import ChoiceCard from "./ChoiceCard";
import { PageBack } from "../ui/PageHeader";

const DeliveryAddress = ({ onclick }) => {
  const [state, setState] = useState(false);
  const { userProfile } = useContext(AuthContext);
  const { setData, data } = useContext(CartProductContext);
  const addresses = userProfile?.deliveryAddresses || [];

  const handleState = () => setState(!state);

  return (
    <div className="space-y-3">
      <PageBack onClick={onclick} />
      <h2 className="section-title">Where should it go?</h2>

      {addresses.map((address, index) => (
        <ChoiceCard
          key={index}
          name="address"
          icon={FiMapPin}
          title={[address?.streetAddress, address?.apartment_suite].filter(Boolean).join(", ")}
          text={[address?.city, address?.state, "United States", address?.zipCode].filter(Boolean).join(", ")}
          checked={data?.deliveryAddress?.streetAddress === address?.streetAddress}
          onSelect={() => setData({ deliveryAddress: address })}
        />
      ))}

      {addresses.length < 3 && (
        <button
          type="button"
          onClick={handleState}
          className="flex w-full items-center justify-center gap-2 rounded-full border-2 border-dashed border-line py-4 text-sm font-bold text-brand-deep transition hover:border-brand hover:bg-brand-soft"
        >
          <FiPlus /> Add delivery address
        </button>
      )}

      <AddDeliveryAddressModal state={state} onclick={handleState} />
    </div>
  );
};

export default DeliveryAddress;
