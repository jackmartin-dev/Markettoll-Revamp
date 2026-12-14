import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { FiChevronLeft, FiChevronRight } from "react-icons/fi";

/**
 * A group of toggle buttons with one blue indicator that glides to the selected
 * item. `scroll` keeps them on one line with arrows when they do not fit.
 */
const SlidingTabs = ({
  items,
  value,
  onChange,
  label,
  scroll = false,
  vertical = false,
  className = "",
  itemClassName = "px-4 py-2",
}) => {
  const trackRef = useRef(null);
  const viewportRef = useRef(null);
  const [box, setBox] = useState(null);
  const [edges, setEdges] = useState({ left: false, right: false });
  const keys = items.map((item) => item.key).join("|");

  useLayoutEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    const measure = () => {
      const active = track.querySelector('[aria-pressed="true"]');
      setBox(
        active
          ? {
              x: active.offsetLeft,
              y: active.offsetTop,
              width: active.offsetWidth,
              height: active.offsetHeight,
            }
          : null
      );
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(track);
    return () => observer.disconnect();
  }, [value, keys]);

  const updateEdges = () => {
    const el = viewportRef.current;
    if (!el) return;
    setEdges({
      left: el.scrollLeft > 4,
      right: el.scrollLeft + el.clientWidth < el.scrollWidth - 4,
    });
  };

  useEffect(() => {
    if (!scroll) return;
    updateEdges();
    window.addEventListener("resize", updateEdges);
    return () => window.removeEventListener("resize", updateEdges);
  }, [scroll, keys]);

  const nudge = (direction) =>
    viewportRef.current?.scrollBy({ left: direction * 320, behavior: "smooth" });

  const track = (
    <div
      ref={trackRef}
      role="group"
      aria-label={label}
      className={`relative flex ${vertical ? "flex-col" : scroll ? "w-max" : ""} ${className}`}
    >
      {box && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute left-0 top-0 rounded-full bg-gradient-to-r from-brand to-brand-deep shadow-[0_8px_18px_-10px_rgba(0,61,172,0.9)] transition-all duration-300 ease-[cubic-bezier(0.3,0.8,0.25,1)] motion-reduce:transition-none"
          style={{
            width: box.width,
            height: box.height,
            transform: `translate(${box.x}px, ${box.y}px)`,
          }}
        />
      )}
      {items.map((item) => {
        const active = item.key === value;
        return (
          <button
            key={item.key}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(item.key)}
            className={`relative z-10 shrink-0 whitespace-nowrap rounded-full text-sm font-bold transition-colors duration-300 ${
              active ? "text-white" : "text-muted hover:text-brand-deep"
            } ${itemClassName}`}
          >
            {item.label}
          </button>
        );
      })}
    </div>
  );

  if (!scroll) return track;

  const arrow =
    "absolute top-1/2 z-20 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-full border border-line bg-white text-brand-deep shadow-card";

  return (
    <div className="relative min-w-0 flex-1">
      <div ref={viewportRef} onScroll={updateEdges} className="no-scrollbar overflow-x-auto">
        {track}
      </div>
      {edges.left && (
        <button type="button" onClick={() => nudge(-1)} aria-label="Scroll left" className={`${arrow} left-0`}>
          <FiChevronLeft />
        </button>
      )}
      {edges.right && (
        <button type="button" onClick={() => nudge(1)} aria-label="Scroll right" className={`${arrow} right-0`}>
          <FiChevronRight />
        </button>
      )}
    </div>
  );
};

export default SlidingTabs;
