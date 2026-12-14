import { useState } from "react";
import { LuEye, LuEyeOff } from "react-icons/lu";

const AuthField = ({ label, icon: Icon, error, type = "text", ...input }) => {
  const [shown, setShown] = useState(false);
  const secret = type === "password";
  const id = input.id || input.name;

  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-bold">
        {label}
      </label>
      <div className="relative">
        {Icon && <Icon className="pointer-events-none absolute left-5 top-1/2 -translate-y-1/2 text-lg text-muted" />}
        <input
          {...input}
          id={id}
          type={secret && shown ? "text" : type}
          aria-invalid={Boolean(error)}
          className={`field !rounded-full ${Icon ? "!pl-12" : "!px-5"} ${secret ? "!pr-14" : ""} ${error ? "!border-sale" : ""}`}
        />
        {secret && (
          <button
            type="button"
            aria-label={shown ? "Hide password" : "Show password"}
            onClick={() => setShown(!shown)}
            className="absolute right-2 top-1/2 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-full text-muted hover:bg-canvas"
          >
            {shown ? <LuEyeOff /> : <LuEye />}
          </button>
        )}
      </div>
      {error ? <p className="mt-1 pl-4 text-xs text-sale">{error}</p> : null}
    </div>
  );
};

export default AuthField;
