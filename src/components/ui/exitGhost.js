/**
 * Dialogs here are removed from the page the moment they close. Leave a copy
 * behind for a few frames so they can fade out instead of vanishing.
 */
export const leaveGhost = (node, wrap) => {
  if (!node || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const ghost = wrap ? wrap(node) : node.cloneNode(true);
  ghost.classList.add("ghost-out");
  ghost.setAttribute("aria-hidden", "true");
  ghost.setAttribute("inert", "");
  document.body.appendChild(ghost);
  setTimeout(() => ghost.remove(), 220);
};
