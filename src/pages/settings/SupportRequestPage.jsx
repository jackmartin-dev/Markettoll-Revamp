import { FiMail, FiMessageCircle } from "react-icons/fi";
import { ActionRow } from "../../components/Settings/ui";

const SupportRequestPage = () => (
  <div className="space-y-3">
    <ActionRow Icon={FiMessageCircle} title="Live chat" text="Talk to our team now." to="/settings/support-request/live-chat" />
    <ActionRow Icon={FiMail} title="Email support" text="Send a request and we will reply by email." to="/settings/support-request/email-support" />
  </div>
);

export default SupportRequestPage;
