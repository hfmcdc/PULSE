/**
 * Seeded, integer-only randomness. Shared by client and server so that a run
 * recorded in the browser can be replayed identically on the server.
 * Never call Math.random() inside lib/games/.
 */
export function hash128(s: string): [number, number, number, number] {
  const h = [1779033703, 3144134277, 1013904242, 2773480762];
  for (let i = 0; i < s.length; i++) {
    const k = s.charCodeAt(i);
    h[0] = h[1] ^ Math.imul(h[0] ^ k, 597399067);
    h[1] = h[2] ^ Math.imul(h[1] ^ k, 2869860233);
    h[2] = h[3] ^ Math.imul(h[2] ^ k, 951274213);
    h[3] = h[0] ^ Math.imul(h[3] ^ k, 2716044179);
  }
  h[0] = Math.imul(h[2] ^ (h[0] >>> 18), 597399067);
  h[1] = Math.imul(h[3] ^ (h[1] >>> 22), 2869860233);
  h[2] = Math.imul(h[0] ^ (h[2] >>> 17), 951274213);
  h[3] = Math.imul(h[1] ^ (h[3] >>> 19), 2716044179);
  return [(h[0] ^ h[1] ^ h[2] ^ h[3]) >>> 0, (h[1] ^ h[0]) >>> 0, (h[2] ^ h[0]) >>> 0, (h[3] ^ h[0]) >>> 0];
}

export function sfc32(a: number, b: number, c: number, d: number): () => number {
  return () => {
    a >>>= 0; b >>>= 0; c >>>= 0; d >>>= 0;
    let t = (a + b) | 0;
    a = b ^ (b >>> 9);
    b = (c + (c << 3)) | 0;
    c = (c << 21) | (c >>> 11);
    d = (d + 1) | 0;
    t = (t + d) | 0;
    c = (c + t) | 0;
    return t >>> 0;
  };
}

export function rngFromSeed(seed: string): () => number {
  return sfc32(...hash128(seed));
}
