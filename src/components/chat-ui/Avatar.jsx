import { useState } from "react";

/** Photo when there is one, otherwise the first letter of the name. */
const Avatar = ({ src, name, className = "h-12 w-12" }) => {
  const [broken, setBroken] = useState(null);

  if (src && src !== "/chat-img.png" && broken !== src) {
    return <img src={src} alt="" onError={() => setBroken(src)} className={`${className} shrink-0 rounded-full border border-line object-cover`} />;
  }
  return (
    <span className={`${className} grid shrink-0 place-items-center rounded-full bg-gradient-to-br from-brand to-brand-deep text-lg font-bold uppercase text-white`}>
      {name?.trim().charAt(0) || "?"}
    </span>
  );
};

export default Avatar;
