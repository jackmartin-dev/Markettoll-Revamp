import { FiEdit2, FiHome, FiMapPin, FiPackage, FiPlus, FiTrash2 } from "react-icons/fi";
import { Panel } from "../../components/Settings/ui";
import React, { useContext, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import SettingsAddressDeleteModal from "../../components/Settings/SettingsAddressDeleteModal";
import { AuthContext } from "../../context/authContext";

const SettingsAddressPage = () => {
  const [showModal, setShowModal] = useState(false);
  const { userProfile } = useContext(AuthContext);
  const [addressId, setAddressId] = useState(null);
  const navigate = useNavigate();

  const handleShowDeleteModal = async (id) => {
    setShowModal(!showModal);
    setAddressId(id);
  };

  const handleNavigateToEdit = (id, type, data) => {
    navigate(`/settings/addresses/edit-addresses/${id}`, {
      state: { from: window.location.href, type: type, data },
    });
  };

  const home = userProfile?.address;
  const pickup = userProfile?.pickupAddress;
  const deliveries = userProfile?.deliveryAddresses || [];
  const join = (...parts) => parts.filter(Boolean).join(", ");
  const small = "btn-secondary !px-4 !py-1.5 text-sm";

  const Line = ({ Icon, children }) => (
    <div className="flex items-start gap-3">
      <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-brand-soft text-lg text-brand-deep">
        <Icon />
      </span>
      <p className="min-w-0 flex-1 self-center break-words text-sm font-medium">{children}</p>
    </div>
  );

  return (
    <div className="space-y-4">
      <SettingsAddressDeleteModal showModal={showModal} onclose={handleShowDeleteModal} id={addressId} />

      <Panel
        title="My location"
        action={
          <Link to="/settings/edit-home-adress" className={small}>
            Edit
          </Link>
        }
      >
        <Line Icon={FiHome}>
          {join(home?.city, home?.state, home?.country) || "Not set yet"}
          {home?.zipCode && ` - ${home.zipCode}`}
        </Line>
      </Panel>

      <Panel
        title="Pickup address"
        action={
          <button type="button" onClick={() => handleNavigateToEdit(pickup?._id, "pickupAddress", pickup)} className={small}>
            {pickup?.state ? "Edit" : "Add"}
          </button>
        }
      >
        <Line Icon={FiPackage}>
          {pickup?.state ? (
            <>
              {join(userProfile?.apartment_suite, pickup.city, pickup.streetAddress, pickup.state, pickup.country)}
              {pickup.zipCode && ` - ${pickup.zipCode}`}
            </>
          ) : (
            "Not set yet"
          )}
        </Line>
      </Panel>

      <Panel title="Delivery addresses" text="Up to three.">
        <ul className="space-y-3">
          {deliveries.map((address) => (
            <li key={address?._id} className="rounded-2xl border border-line p-3">
              <Line Icon={FiMapPin}>
                {join(address?.apartment_suite, address?.streetAddress, address?.state, address?.country)}
                {address?.zipCode && ` - ${address.zipCode}`}
              </Line>
              <div className="mt-3 flex justify-end gap-2">
                <button type="button" onClick={() => handleNavigateToEdit(address?._id, "deliveryAddress", address)} className={small}>
                  <FiEdit2 /> Edit
                </button>
                <button type="button" onClick={() => handleShowDeleteModal(address?._id)} className={`${small} !text-sale`}>
                  <FiTrash2 /> Delete
                </button>
              </div>
            </li>
          ))}
        </ul>
        {deliveries.length < 3 && (
          <Link
            to="/settings/addresses/add-addresses"
            className="mt-3 flex items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-line py-4 text-sm font-bold text-brand-deep hover:border-brand"
          >
            <FiPlus /> Add a delivery address
          </Link>
        )}
      </Panel>
    </div>
  );
};

export default SettingsAddressPage;
