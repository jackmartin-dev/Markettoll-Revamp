import axios from "axios";
import React, { useContext } from "react";
import { BASE_URL } from "../../api/api";
import { AuthContext } from "../../context/authContext";
import Modal from "../ui/Modal";

const SettingsAddressDeleteModal = ({ showModal, onclose, id }) => {
  const { user, fetchUserProfile } = useContext(AuthContext);

  const deleteAddress = async () => {
    try {
      const res = await axios.delete(
        `${BASE_URL}/users/delivery-address/${id}`,
        {
          headers: {
            Authorization: `Bearer ${user?.token}`,
          },
        }
      );
      console.log("address deleted >>>", res?.data);
      if (res?.data?.success) {
        onclose();
        fetchUserProfile();
      }
    } catch (error) {
      console.log("address delete errr >>>>", error?.response?.data?.message);
    }
  };
  return (
    <Modal open={Boolean(showModal)} onClose={onclose} title="Delete address?" description="It will be removed from your account." className="max-w-sm">
      <div className="grid grid-cols-2 gap-3">
        <button type="button" onClick={onclose} className="btn-secondary" autoFocus>
          Cancel
        </button>
        <button type="button" onClick={deleteAddress} className="btn-danger">
          Delete
        </button>
      </div>
    </Modal>
  );
};

export default SettingsAddressDeleteModal;
