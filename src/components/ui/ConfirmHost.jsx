import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import Modal from "./Modal";
import { CONFIRM_EVENT } from "./confirm";

const ConfirmHost = () => {
  const [request, setRequest] = useState(null);
  const { pathname } = useLocation();

  useEffect(() => {
    const onAsk = (event) => setRequest(event.detail);
    window.addEventListener(CONFIRM_EVENT, onAsk);
    return () => window.removeEventListener(CONFIRM_EVENT, onAsk);
  }, []);

  const answer = (value) => {
    request?.resolve(value);
    setRequest(null);
  };

  useEffect(() => answer(false), [pathname]);

  return (
    <Modal
      open={Boolean(request)}
      onClose={() => answer(false)}
      title={request?.title}
      description={request?.message}
      className="max-w-sm"
    >
      <div className="grid grid-cols-2 gap-3">
        <button type="button" onClick={() => answer(false)} className="btn-secondary" autoFocus>
          {request?.cancelLabel || "Cancel"}
        </button>
        <button type="button" onClick={() => answer(true)} className="btn-danger">
          {request?.confirmLabel || "Delete"}
        </button>
      </div>
    </Modal>
  );
};

export default ConfirmHost;
