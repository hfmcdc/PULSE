import { describe, expect, it } from 'vitest';
import { validateName } from './moderation';

describe('validateName', () => {
  it('accepts normal names and trims spaces', () => {
    expect(validateName('  Kestrel_7 ')).toEqual({ ok: true, name: 'Kestrel_7' });
  });
  it('rejects length and characters', () => {
    expect(validateName('ab').ok).toBe(false);
    expect(validateName('a'.repeat(21)).ok).toBe(false);
    expect(validateName('bad<script>').ok).toBe(false);
  });
  it('rejects blocked words, including simple disguises', () => {
    expect(validateName('Admin').ok).toBe(false);
    expect(validateName('h1tler'.replace('1', 'i')).ok).toBe(false);
    expect(validateName('sh_it').ok).toBe(false);
  });
});
