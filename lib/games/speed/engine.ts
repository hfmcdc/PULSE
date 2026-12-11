import { rngFromSeed } from '../rng';
import type { EngineResult, GameEngine, RunInput } from '../types';

export const DURATION_MS = 60000;
export const MIN_RANK_ACCURACY = 85;
const MAX_WPM = 250;
const bad = (flag: string): EngineResult => ({ valid: false, score: 0, rating: 0, summary: {}, flags: [flag] });

// Plain, common English words. Original list, no copyrighted text.
const WORDS = ('the of and to in is it you that he was for on are with as his they be at one have this from or had by hot but some what there we can out other were all your when up use word how said an each she which do their time if will way about many then them write would like so these her long make thing see him two has look more day could go come did number sound no most people my over know water than call first who may down side been now find any new work part take get place made live where after back little only round man year came show every good me give our under name very through just form much great think say help low line before turn cause same mean differ move right boy old too does tell sentence set three want air well also play small end put home read hand port large spell add even land here must big high such follow act why ask men change went light kind off need house picture try us again animal point mother world near build self earth father head stand own page should country found answer school grow study still learn plant cover food sun four between state keep eye never last let thought city tree cross farm hard start might story saw far sea draw left late run while press close night real life few north open seem together next white children begin got walk example ease paper group always music those both mark often letter until mile river car feet care second book carry took science eat room friend began idea fish mountain stop once base hear horse cut sure watch color face wood main enough plain girl usual young ready above ever red list though feel talk bird soon body dog family direct pose leave song measure door product black short numeral class wind question happen complete ship area half rock order fire south problem piece told knew pass since top whole king space heard best hour better true during hundred five remember step early hold west ground interest reach fast verb sing listen six table travel less morning ten simple several vowel toward war lay against pattern slow center love person money serve appear road map rain rule govern pull cold notice voice unit power town fine certain fly fall lead cry dark machine note wait plan figure star box noun field rest correct able pound done beauty drive stood contain front teach week final gave green oh quick develop ocean warm free minute strong special mind behind clear tail produce fact street inch multiply nothing course stay wheel full force blue object decide surface deep moon island foot system busy test record boat common gold possible plane stead dry wonder laugh thousand ago ran check game shape equate hot miss brought heat snow tire bring yes distant fill east paint language among').split(' ');

export function text(seed: string): string {
  const r = rngFromSeed(`${seed}:speed`);
  return Array.from({ length: 320 }, () => WORDS[r() % WORDS.length]).join(' ');
}

/** 15 WPM = 0, 150 WPM = 1000 (provisional). */
export const ratingFor = (wpm: number) => Math.max(0, Math.min(1000, Math.round((1000 * (wpm - 15)) / 135)));

/** Inputs: key (v = single character) and back. t is ms since the first keystroke. */
export const speedEngine: GameEngine = {
  id: 'speed',
  version: 1,
  replay(seed: string, inputs: RunInput[]): EngineResult {
    const target = text(seed);
    let buf = '', prev = 0, keys = 0, mistyped = 0, sameMs = 0;
    const gaps: number[] = [];
    for (const i of inputs) {
      if (typeof i.t !== 'number' || i.t < prev || i.t > DURATION_MS + 300) return bad('bad_time');
      if (keys > 0) { const g = i.t - prev; gaps.push(g); if (g === 0) sameMs++; }
      prev = i.t;
      if (i.k === 'key') {
        if (typeof i.v !== 'string' || i.v.length !== 1) return bad('bad_input');
        keys++;
        if (buf.length >= target.length) break;
        if (i.v !== target[buf.length]) mistyped++;
        buf += i.v;
      } else if (i.k === 'back') { keys++; buf = buf.slice(0, -1); }
      else return bad('bad_input');
    }
    if (sameMs >= 3) return bad('burst_input');
    let correct = 0;
    for (let n = 0; n < buf.length; n++) if (buf[n] === target[n]) correct++;
    const errors = buf.length - correct;
    const wpm = Math.max(0, correct / 5 - errors); // fixed one-minute window
    if (wpm > MAX_WPM) return bad('impossible_speed');
    const typedKeys = Math.max(1, keys);
    const accuracy = Math.round((1000 * (typedKeys - mistyped)) / typedKeys) / 10;
    const flags: string[] = [];
    if (accuracy < MIN_RANK_ACCURACY) flags.push('unranked_accuracy');
    if (gaps.length >= 50) {
      const m = gaps.reduce((a, b) => a + b, 0) / gaps.length;
      const sd = Math.sqrt(gaps.reduce((a, b) => a + (b - m) ** 2, 0) / gaps.length);
      if (sd < 10) flags.push('regular_timing');
    }
    const score = Math.round(wpm * 10) / 10;
    return { valid: true, score, rating: ratingFor(score), summary: { accuracy, correctChars: correct, errors }, flags };
  },
};
