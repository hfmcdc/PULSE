/** Display-name rules. Extend BLOCKED over time; this is a first line of defence, not a complete filter. */
const BLOCKED = ['fuck', 'shit', 'cunt', 'bitch', 'nazi', 'hitler', 'rape', 'admin', 'moderator', 'pulse team'];

export function validateName(raw: string): { ok: true; name: string } | { ok: false; reason: string } {
  const name = raw.normalize('NFKC').replace(/\s+/g, ' ').trim();
  if (name.length < 3 || name.length > 20) return { ok: false, reason: 'name_length' };
  if (!/^[A-Za-z0-9 _-]+$/.test(name)) return { ok: false, reason: 'name_characters' };
  const flat = name.toLowerCase().replace(/[^a-z]/g, '').replace(/0/g, 'o');
  if (BLOCKED.some((w) => flat.includes(w.replace(/ /g, '')))) return { ok: false, reason: 'name_not_allowed' };
  return { ok: true, name };
}
