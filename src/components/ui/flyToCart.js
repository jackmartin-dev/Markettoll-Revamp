const DURATION = 900;

const shown = (node) => {
  const rect = node.getBoundingClientRect();
  return rect.width > 0 && rect.bottom > 0 && rect.top < window.innerHeight;
};

const bump = (node) =>
  node.animate(
    [
      { scale: 1, boxShadow: "0 0 0 0 rgba(0,152,234,0.7)" },
      { scale: 1.35, offset: 0.35 },
      { scale: 0.9, offset: 0.65 },
      { scale: 1, boxShadow: "0 0 0 16px rgba(0,152,234,0)" },
    ],
    { duration: 550, easing: "ease-out" }
  );

/** Where the flight starts: the product photo if it can be seen, else the bottom of the screen. */
export const startOf = (photo) => {
  if (photo) {
    const rect = photo.getBoundingClientRect();
    const x = rect.left + rect.width / 2;
    const y = rect.top + rect.height / 2;
    if (photo.contains(document.elementFromPoint(x, y))) return rect;
  }
  return new DOMRect(window.innerWidth / 2 - 60, window.innerHeight - 200, 120, 120);
};

/**
 * Throws a copy of the product photo along an arc into the cart icon on screen.
 * Resolves when it lands. Icons take part by carrying `data-cart-target`.
 */
export const flyToCart = (src, from) => {
  const target = [...document.querySelectorAll("[data-cart-target]")].find(shown);
  if (!target) return Promise.resolve();
  if (!src || !target.animate || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    return Promise.resolve();
  }

  const to = target.getBoundingClientRect();
  const size = Math.min(from.width, from.height, 150);
  const startX = from.left + from.width / 2;
  const startY = from.top + from.height / 2;
  const dx = to.left + to.width / 2 - startX;
  const dy = to.top + to.height / 2 - startY;

  // The wrapper carries it sideways and the photo carries it up; easing the two
  // differently is what bends the path.
  const carrier = document.createElement("div");
  carrier.setAttribute("aria-hidden", "true");
  carrier.style.cssText = `position:fixed;z-index:200;pointer-events:none;width:${size}px;height:${size}px;left:${startX - size / 2}px;top:${startY - size / 2}px`;
  const image = document.createElement("img");
  image.src = src;
  image.alt = "";
  image.style.cssText =
    "width:100%;height:100%;object-fit:cover;border-radius:999px;border:4px solid #fff;background:#fff;box-shadow:0 18px 40px -12px rgba(0,36,104,.6)";
  carrier.append(image);
  document.body.append(carrier);

  const timing = { duration: DURATION, fill: "forwards" };
  carrier.animate([{ translate: "0px 0px" }, { translate: `${dx}px 0px` }], {
    ...timing,
    easing: "cubic-bezier(0.55, 0, 0.85, 0.45)",
  });
  image.animate([{ translate: "0px 0px" }, { translate: `0px ${dy}px` }], {
    ...timing,
    easing: "cubic-bezier(0.25, 0.6, 0.35, 1)",
  });
  const shrink = image.animate(
    [
      { scale: 0.4, rotate: "0deg", opacity: 0 },
      { scale: 1.12, opacity: 1, offset: 0.18 },
      { scale: 0.7, opacity: 1, offset: 0.6 },
      { scale: 24 / size, rotate: "-35deg", opacity: 0.6 },
    ],
    timing
  );

  const landed = () => {
    carrier.remove();
    bump(target);
  };
  return shrink.finished.then(landed, landed);
};
