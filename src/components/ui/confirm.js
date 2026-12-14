export const CONFIRM_EVENT = "markettoll:confirm";

/**
 * Ask before doing something destructive. Resolves true only if the person
 * presses the confirm button.
 *   if (!(await confirmAction({ title, message, confirmLabel }))) return;
 */
export const confirmAction = (options) =>
  new Promise((resolve) =>
    window.dispatchEvent(new CustomEvent(CONFIRM_EVENT, { detail: { ...options, resolve } }))
  );

export const confirmUnsave = (kind = "product") =>
  confirmAction({
    title: "Remove from favourites?",
    message: `This ${kind} will leave your saved list.`,
    confirmLabel: "Remove",
  });
