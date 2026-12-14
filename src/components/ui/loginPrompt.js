export const LOGIN_EVENT = "markettoll:login-needed";

/** Explain why signing in is needed instead of bouncing to another page. */
export const askLogin = (action) =>
  window.dispatchEvent(new CustomEvent(LOGIN_EVENT, { detail: action }));
