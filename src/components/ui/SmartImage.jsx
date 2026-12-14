import { useEffect, useRef, useState } from "react";
import { FiImage } from "react-icons/fi";

/**
 * Fills its (relative) parent. A shimmer holds the space and the photo fades in
 * only once it has fully arrived, so large uploads never paint in strips.
 */
const SmartImage = ({
  src,
  alt = "",
  fit = "cover",
  priority = false,
  className = "",
  onReady,
}) => {
  const ref = useRef(null);
  const [status, setStatus] = useState("loading");

  const ready = () => {
    setStatus("ready");
    onReady?.();
  };

  useEffect(() => {
    // A cached photo can be complete before React attaches onLoad.
    const img = ref.current;
    if (img?.complete && img.naturalWidth > 0) ready();
    else setStatus(src ? "loading" : "error");
  }, [src]);

  return (
    <>
      {status === "loading" && <span aria-hidden="true" className="shimmer absolute inset-0" />}
      {status === "error" && (
        <span className="absolute inset-0 grid place-items-center bg-canvas text-3xl text-muted/50">
          <FiImage aria-hidden="true" />
        </span>
      )}
      {src && (
        <img
          ref={ref}
          src={src}
          alt={alt}
          loading={priority ? "eager" : "lazy"}
          // React 18 only forwards the lowercase spelling.
          // eslint-disable-next-line react/no-unknown-property
          fetchpriority={priority ? "high" : undefined}
          decoding="async"
          onLoad={ready}
          onError={() => setStatus("error")}
          className={`absolute inset-0 h-full w-full transition duration-500 ${
            fit === "contain" ? "object-contain" : "object-cover"
          } ${status === "ready" ? "opacity-100" : "opacity-0"} ${className}`}
        />
      )}
    </>
  );
};

/** The listing's display photo first, then the rest. */
export const orderedImages = (images = []) => {
  const main = images.find((image) => image?.displayImage === true) || images[0];
  return [main, ...images.filter((image) => image !== main)]
    .map((image) => image?.url)
    .filter(Boolean);
};

/**
 * Cover photo that swaps to the second one on hover or keyboard focus of the
 * surrounding `group`. The second photo is only downloaded once asked for.
 */
export const HoverImages = ({ images, fit = "cover", priority = false }) => {
  const [first, second] = orderedImages(images);
  const [wanted, setWanted] = useState(false);
  const [secondReady, setSecondReady] = useState(false);

  return (
    <span
      className="absolute inset-0 block"
      onPointerEnter={() => setWanted(true)}
    >
      <SmartImage
        src={first}
        fit={fit}
        priority={priority}
        className="group-hover:scale-[1.04] motion-reduce:transform-none"
      />
      {second && wanted && (
        <span
          className={`absolute inset-0 block bg-white opacity-0 transition duration-500 ${
            secondReady ? "group-hover:opacity-100 group-focus-within:opacity-100" : ""
          }`}
        >
          <SmartImage
            src={second}
            fit={fit}
            priority
            onReady={() => setSecondReady(true)}
            className="group-hover:scale-[1.04] motion-reduce:transform-none"
          />
        </span>
      )}
      {second && (
        <span aria-hidden="true" className="absolute bottom-3 right-3 flex gap-1">
          <span className="h-1.5 w-4 rounded-full bg-white shadow transition-all group-hover:w-1.5 group-hover:bg-white/70" />
          <span className="h-1.5 w-1.5 rounded-full bg-white/70 shadow transition-all group-hover:w-4 group-hover:bg-white" />
        </span>
      )}
    </span>
  );
};

export default SmartImage;
