import { useEffect, useRef } from "react";

const GRAVITY = 2600; // px per second squared
const BOUNCE = 0.36; // share of the speed kept after hitting the floor
const STEP = 1 / 60;

/**
 * Simulates one body falling `height` pixels onto its resting place: it
 * accelerates, hits, squashes, bounces lower each time, and rocks to its final
 * angle. Returns one keyframe per frame.
 */
const simulate = ({ height, x, tilt, spin }) => {
  const frames = [];
  let y = -height;
  let speed = 0;
  let angle = tilt + spin;
  let turn = -spin * 0.6;
  let squash = 0;
  let landed = false;
  let resting = false;

  for (let i = 0; i < 240 && !(resting && Math.abs(angle - tilt) < 0.15 && squash < 0.004); i += 1) {
    if (!resting) {
      speed += GRAVITY * STEP;
      y += speed * STEP;
      if (y >= 0) {
        y = 0;
        squash = Math.min(speed / 9000, 0.14);
        // An off-centre hit throws the body into a rock.
        turn += (tilt - angle) * 5 + speed * 0.006 * Math.sign(spin);
        speed *= -BOUNCE;
        landed = true;
        if (Math.abs(speed) < 90) {
          speed = 0;
          resting = true;
        }
      }
    }
    if (landed) turn += ((tilt - angle) * 190 - turn * 11) * STEP;
    angle += turn * STEP;
    frames.push({
      translate: `${x}px ${y.toFixed(1)}px`,
      rotate: `${angle.toFixed(2)}deg`,
      scale: `${(1 + squash * 0.6).toFixed(3)} ${(1 - squash).toFixed(3)}`,
    });
    squash *= 0.72;
  }

  frames.push({ translate: `${x}px 0px`, rotate: `${tilt}deg`, scale: "1 1" });
  return frames;
};

/**
 * Drops the element into place when it appears. `x` and `tilt` are where it
 * comes to rest, `delay` is in seconds, and `spin` is the angle it starts off by.
 */
export const useDrop = ({ x = 0, tilt = 0, delay = 0, spin = 12 }) => {
  const ref = useRef(null);

  useEffect(() => {
    const node = ref.current;
    if (!node?.animate || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return undefined;
    // Start just above the top of the window.
    const height = node.getBoundingClientRect().bottom + 40;
    const frames = simulate({ height, x, tilt, spin });
    const animation = node.animate(frames, {
      duration: frames.length * STEP * 1000,
      delay: delay * 1000,
      fill: "backwards",
      easing: "linear",
    });
    return () => animation.cancel();
  }, [x, tilt, delay, spin]);

  return [ref, { translate: `${x}px 0px`, rotate: `${tilt}deg`, transformOrigin: "50% 100%" }];
};
