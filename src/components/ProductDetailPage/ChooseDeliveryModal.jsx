import React from "react";
import { GiCardPickup } from "react-icons/gi";
import Modal from "../ui/Modal";
import { MdOutlineKeyboardArrowRight } from "react-icons/md";

const ChooseDeliveryModal = ({
  showPopup,
  handleShowPopup,
  fulfillmentMethod,
  setFulfillmentMethod,
  handleSelectFulfillmentMethod,
}) => {
  const handlePickupClick = () => {
    handleSelectFulfillmentMethod({ selfPickup: true, delivery: false });
  };

  const handleDeliveryClick = () => {
    handleSelectFulfillmentMethod({ selfPickup: false, delivery: true });
  };

  const options = [
    {
      label: "Pickup",
      hint: "Collect it from the seller",
      onClick: handlePickupClick,
      icon: <GiCardPickup />,
    },
    {
      label: "Delivery",
      hint: "Have it sent to your address",
      onClick: handleDeliveryClick,
      icon: <img src="/truck-icon.png" alt="" className="h-5 w-5" />,
    },
  ];

  return (
    <Modal
      open={showPopup}
      onClose={handleShowPopup}
      title="How do you want to get it?"
    >
      <div className="flex flex-col gap-3">
        {options.map((option) => (
          <button
            key={option.label}
            type="button"
            onClick={option.onClick}
            className="group flex items-center gap-4 rounded-3xl border border-line p-4 text-left transition hover:border-brand hover:bg-brand-soft"
          >
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-gradient-to-br from-brand to-brand-deep text-xl text-white">
              {option.icon}
            </span>
            <span className="flex-1">
              <span className="block text-sm font-bold">{option.label}</span>
              <span className="block text-xs text-muted">{option.hint}</span>
            </span>
            <MdOutlineKeyboardArrowRight className="text-xl text-muted group-hover:text-brand-deep" />
          </button>
        ))}
      </div>
    </Modal>
  );
};

export default ChooseDeliveryModal;
