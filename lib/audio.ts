import { readNum } from './storage';

const FREQ = [262, 294, 330, 392, 440, 523, 587, 659, 784];

/** Small Web Audio helper. Must be unlocked by a user gesture (call unlock() on Start). */
export class AudioKit {
  private ctx: AudioContext | null = null;
  muted = false;

  unlock() {
    if (!this.ctx) {
      const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (Ctor) this.ctx = new Ctor();
    }
    if (this.ctx?.state === 'suspended') void this.ctx.resume();
  }

  private play(freq: number, type: OscillatorType, dur: number, peak: number) {
    if (this.muted || !this.ctx) return;
    const vol = Math.max(0, Math.min(1, readNum('pulse.sfx') ?? 0.8));
    peak = (peak * vol) / 0.8;
    const t = this.ctx.currentTime;
    const o = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    o.type = type;
    o.frequency.value = freq;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(peak, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(this.ctx.destination);
    o.start(t);
    o.stop(t + dur + 0.02);
  }

  tone(cell: number, dur = 0.22) { this.play(FREQ[cell] ?? 262, 'triangle', dur, 0.16); }
  buzz() { this.play(110, 'sawtooth', 0.3, 0.12); }
}
