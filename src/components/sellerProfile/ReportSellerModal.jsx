import React, { useContext, useState } from "react";
import { FiCheck } from "react-icons/fi";
import axios from "axios";
import { BASE_URL } from "../../api/api";
import { AuthContext } from "../../context/authContext";
import { toast } from "react-toastify";
import ButtonLoader from "../Global/ButtonLoader";
import Modal from "../ui/Modal";

const reportIssues = [
  "Item Not Received",
  "Item Not as Described",
  "Fake Product",
  "Poor Customer Services",
  "Fraudulent Activity",
  "Spam or Sacs",
  "Others",
];

const ReportSellerModal = ({ openReportModal, setOpenReportModal, sellerId }) => {
  const [selectedOption, setSelectedOption] = useState(null);
  const [otherText, setOtherText] = useState("");
  const { user } = useContext(AuthContext);
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  const choose = (value) => {
    setSelectedOption(value);
    if (value !== "Others") setOtherText("");
  };

  const close = () => {
    setOpenReportModal(false);
    setSent(false);
  };

  const handleReportUser = async () => {
    if (!selectedOption) {
      toast.error("Please choose an option");
      return;
    }
    setLoading(true);
    try {
      const res = await axios.post(
        `${BASE_URL}/users/report/${sellerId}`,
        {
          type: "seller-profile",
          selectedReason: selectedOption,
          otherReason: otherText,
        },
        {
          headers: {
            Authorization: `Bearer ${user?.token}`,
          },
        }
      );
      if (res?.data?.success) setSent(true);
    } catch (error) {
      console.log("error while reporting user >>>", error);
      toast.error(error?.response?.data?.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      open={openReportModal}
      onClose={close}
      title={sent ? "Report sent" : "Report this seller"}
      description={sent ? undefined : "Choose what went wrong."}
      className="max-w-lg"
    >
      {sent ? (
        <div className="flex flex-col items-center gap-4 text-center">
          <span className="grid h-16 w-16 place-items-center rounded-full bg-emerald-50 text-3xl text-emerald-600">
            <FiCheck />
          </span>
          <p className="text-sm text-muted">You have successfully reported the seller.</p>
          <button type="button" onClick={close} className="btn-primary w-full !py-3">
            Done
          </button>
        </div>
      ) : (
        <>
          <div role="radiogroup" aria-label="Reason" className="flex flex-wrap gap-2">
            {reportIssues.map((reason) => (
              <button
                key={reason}
                type="button"
                role="radio"
                aria-checked={selectedOption === reason}
                onClick={() => choose(reason)}
                className={`chip ${selectedOption === reason ? "chip-active" : ""}`}
              >
                {selectedOption === reason && <FiCheck />}
                {reason === "Spam or Sacs" ? "Spam or Scams" : reason}
              </button>
            ))}
          </div>

          {selectedOption === "Others" && (
            <textarea
              className="field enter mt-4 h-28 resize-none"
              aria-label="Your reason"
              placeholder="Write your reason here"
              value={otherText}
              onChange={(e) => setOtherText(e.target.value)}
            />
          )}

          <div className="mt-6 flex justify-end gap-2">
            <button type="button" onClick={close} className="btn-secondary">
              Cancel
            </button>
            <button
              type="button"
              onClick={handleReportUser}
              disabled={!selectedOption || loading}
              className="btn-danger min-w-36"
            >
              {loading ? <ButtonLoader /> : "Send report"}
            </button>
          </div>
        </>
      )}
    </Modal>
  );
};

export default ReportSellerModal;
