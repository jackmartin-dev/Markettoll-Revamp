import { Field, Panel, SuccessDialog } from "../../components/Settings/ui";
import React, { useContext, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { BASE_URL } from "../../api/api";
import { AuthContext } from "../../context/authContext";
import { toast } from "react-toastify";
import RequestSentModal from "../../components/Global/RequestSentModal";
import ButtonLoader from "../../components/Global/ButtonLoader";

const EmailSupportPage = () => {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(false);
  const { user } = useContext(AuthContext);
  const [success, setSuccess] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await axios.post(
        `${BASE_URL}/users/email-support-request`,
        {
          title,
          description,
        },
        {
          headers: {
            Authorization: `Bearer ${user?.token}`,
          },
        }
      );
      console.log("email support sent >>>>", res);
      if (res?.status == 201) {
        setSuccess(true);
      }
    } catch (error) {
      console.log("err while sending email >>>", error?.response);
      toast.error(error?.response?.data?.message);
    } finally {
      setLoading(false);
    }
  };

  const handleCloseModal = () => {
    setSuccess(false);
    navigate("/settings/support-request");
  };
  return (
    <Panel title="Tell us what happened" text="We reply to the email on your account.">
      <form onSubmit={handleSubmit} className="space-y-4">
        <Field label="Title" placeholder="Enter a title" required value={title} onChange={(e) => setTitle(e.target.value)} />
        <label className="block text-sm font-bold">
          Description
          <textarea
            required
            rows={6}
            placeholder="Describe the problem"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="field mt-1.5 !rounded-3xl font-normal"
          />
        </label>
        <button type="submit" disabled={loading} className="btn-primary w-full !py-3">
          {loading ? <ButtonLoader /> : "Submit request"}
        </button>
      </form>
      <SuccessDialog open={success} onClose={handleCloseModal} title="Request sent" text="Our team will get back to you by email." />
    </Panel>
  );
};

export default EmailSupportPage;
