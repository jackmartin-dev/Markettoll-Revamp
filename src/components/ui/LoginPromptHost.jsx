import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { FiHeart, FiLock, FiMessageCircle, FiShoppingCart } from "react-icons/fi";
import Modal from "./Modal";
import { LOGIN_EVENT } from "./loginPrompt";

const perks = [
  [FiShoppingCart, "Buy with delivery or self pickup"],
  [FiHeart, "Save products and services you like"],
  [FiMessageCircle, "Chat with sellers and support"],
];

const LoginPromptHost = () => {
  const [action, setAction] = useState(null);
  const navigate = useNavigate();
  const { pathname } = useLocation();

  useEffect(() => {
    const onAsk = (event) => setAction(event.detail || "continue");
    window.addEventListener(LOGIN_EVENT, onAsk);
    return () => window.removeEventListener(LOGIN_EVENT, onAsk);
  }, []);

  useEffect(() => setAction(null), [pathname]);

  const go = (path) => {
    setAction(null);
    navigate(path);
  };

  return (
    <Modal open={Boolean(action)} onClose={() => setAction(null)} title="Sign in to continue" className="max-w-sm">
      <div className="flex items-center gap-4 rounded-2xl bg-brand-soft p-4">
        <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-gradient-to-br from-brand to-brand-deep text-xl text-white">
          <FiLock />
        </span>
        <p className="text-sm font-medium text-ink">You need a Markettoll account to {action}.</p>
      </div>
      <ul className="my-5 space-y-3">
        {perks.map(([Icon, text]) => (
          <li key={text} className="flex items-center gap-3 text-sm text-muted">
            <Icon className="text-brand-deep" /> {text}
          </li>
        ))}
      </ul>
      <div className="grid gap-2">
        <button type="button" onClick={() => go("/login")} className="btn-primary !py-3" autoFocus>
          Log in
        </button>
        <button type="button" onClick={() => go("/sign-up")} className="btn-secondary !py-3">
          Create an account
        </button>
      </div>
    </Modal>
  );
};

export default LoginPromptHost;
