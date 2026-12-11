/** Safe localStorage wrappers (storage can be blocked or full). */
export const readStr = (k: string): string | null => { try { return localStorage.getItem(k); } catch { return null; } };
export const writeStr = (k: string, v: string) => { try { localStorage.setItem(k, v); } catch { /* ignore */ } };
export const readNum = (k: string): number | null => {
  const v = parseFloat(readStr(k) ?? '');
  return Number.isFinite(v) ? v : null;
};
