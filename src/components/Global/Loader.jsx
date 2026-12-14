import React from "react";

/** Full page: the logo inside a turning ring. Inline ("fit"): three dots. */
const Loader = ({ w = "full" }) => {
  if (w !== "full") {
    return (
      <div role="status" className="flex w-full justify-center gap-1.5 py-2">
        <span className="loader-dot" />
        <span className="loader-dot [animation-delay:0.15s]" />
        <span className="loader-dot [animation-delay:0.3s]" />
        <span className="sr-only">Loading...</span>
      </div>
    );
  }

  return (
    <div role="status" className="flex min-h-[70vh] w-full flex-col items-center justify-center gap-5">
      <span className="page-loader">
        <img src="/markettol-logo.png" alt="" />
      </span>
      <span className="loader-track" aria-hidden="true" />
      <span className="sr-only">Loading...</span>
    </div>
  );
};

export default Loader;
