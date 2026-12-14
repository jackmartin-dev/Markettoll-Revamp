import React, { useContext, useState } from "react";
import { AuthContext } from "../../context/authContext";
import axios from "axios";
import { BASE_URL } from "../../api/api";
import { toast } from "react-toastify";
import ButtonLoader from "../Global/ButtonLoader";
import VerifyOtpModal from "./VerifyOtpModal";
import Modal from "../ui/Modal";

const UpdatePhoneNumberModal = ({ openPhoneModal, onclick }) => {
  const [otpModal, setOtpModal] = useState(false);
  const { userProfile } = useContext(AuthContext);

  const handleOtpModal = () => {
    setOtpModal(!otpModal);
  };
  const { user } = useContext(AuthContext);
  const [phone, setPhone] = useState(userProfile?.phoneNumber?.value || "");
  const [loading, setLoading] = useState(false);

  const handleUpdatePhoneNumber = async () => {
    setLoading(true);
    try {
      const res = await axios.post(
        `${BASE_URL}/users/update-phone-number-send-sms-otp`,
        {
          phoneNumber: {
            code: 1,
            value: phone,
          },
        },
        {
          headers: {
            Authorization: `Bearer ${user?.token}`,
            "Content-Type": "application/json",
          },
        }
      );
      console.log("update phone res >>>>>", res?.data);
      if (res?.data?.success) {
        handleOtpModal();
        // onclick();
        localStorage.setItem("phone", phone);
        // toast.success(res?.data?.message);
      }
    } catch (error) {
      console.log("update phone number error >>>>", error);
      toast.error(error?.response?.data?.message);
      onclick();
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Modal
        open={openPhoneModal && !otpModal}
        onClose={onclick}
        title="Change your phone number"
        description="We'll text a verification code to the new number."
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleUpdatePhoneNumber();
          }}
        >
          <label className="block text-sm font-bold">
            New phone number
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="field mt-1.5 font-normal"
              placeholder="+1 000 000 0000"
            />
          </label>
          <button type="submit" disabled={loading || !phone} className="btn-primary mt-4 w-full !py-3">
            {loading ? <ButtonLoader /> : "Send code"}
          </button>
        </form>
      </Modal>
      {openPhoneModal && <VerifyOtpModal otpModal={otpModal} onclick={handleOtpModal} onclick2={onclick} />}
    </>
  );
};
export default UpdatePhoneNumberModal;
