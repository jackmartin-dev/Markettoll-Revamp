import { useNavigate } from "react-router-dom";
import { FiArrowLeft } from "react-icons/fi";

/** The one back control used everywhere. Goes back in history unless told otherwise. */
const BackButton = ({ onClick, to, className = "" }) => {
  const navigate = useNavigate();
  const goBack = () => {
    if (to) return navigate(to);
    // A deep link has no history to return to.
    if (window.history.state?.idx > 0) return navigate(-1);
    navigate("/");
  };

  return (
    <button
      type="button"
      onClick={onClick || goBack}
      aria-label="Back"
      title="Back"
      className={`group grid h-11 w-11 shrink-0 place-items-center rounded-full border border-line bg-white text-xl text-ink shadow-card transition hover:border-brand-deep hover:bg-brand-deep hover:text-white active:scale-95 ${className}`}
    >
      <FiArrowLeft className="transition-transform group-hover:-translate-x-0.5" />
    </button>
  );
};

export default BackButton;
