import 'server-only';
import { Timestamp } from 'firebase-admin/firestore';

/** Converts Firestore Timestamps to ISO strings so data can be sent as JSON. */
export function plain(v: unknown): unknown {
  if (v instanceof Timestamp) return v.toDate().toISOString();
  if (Array.isArray(v)) return v.map(plain);
  if (v && typeof v === 'object') return Object.fromEntries(Object.entries(v as object).map(([k, x]) => [k, plain(x)]));
  return v;
}
