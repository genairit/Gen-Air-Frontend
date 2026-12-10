/** A pop-up comes back only once its interval has passed since it was last shown (prototype FOLLOW_SHOWN). */
export const isPopupDue = (lastShown: number | null, now: number, intervalMs: number): boolean =>
  lastShown === null || !Number.isFinite(lastShown) || now - lastShown >= intervalMs;

export const readPopupShown = (key: string): number | null => {
  try {
    const raw = window.localStorage.getItem(key);
    const value = raw === null ? Number.NaN : Number(raw);
    return Number.isFinite(value) ? value : null;
  } catch {
    return null;
  }
};

export const writePopupShown = (key: string): void => {
  try {
    window.localStorage.setItem(key, String(Date.now()));
  } catch {
    // storage unavailable: the pop-up simply comes back on the next load
  }
};
