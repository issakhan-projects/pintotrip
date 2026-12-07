const STORAGE_KEY = "ptt:welcomeDiscountPending";

/** Mark that the post-signup welcome discount should be shown after navigation. */
export function markWelcomeDiscountPending(): void {
  try {
    window.sessionStorage.setItem(STORAGE_KEY, "1");
  } catch {
    // Private mode / blocked storage — ignore.
  }
}

/** Consume the pending flag (true once). */
export function consumeWelcomeDiscountPending(): boolean {
  try {
    if (window.sessionStorage.getItem(STORAGE_KEY) === "1") {
      window.sessionStorage.removeItem(STORAGE_KEY);
      return true;
    }
  } catch {
    // ignore
  }
  return false;
}
