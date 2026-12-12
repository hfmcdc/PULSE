import { ACHIEVEMENTS } from '@/lib/server/achievements';

/* Every badge is drawn here as an SVG, so the screen and the shared picture always match. */

type Shape = [points: number, inner: number, turn?: number] | 'circle' | 'shield' | 'flame' | 'crown' | 'gem' | 'squircle' | 'banner';
type Deco = 'rays' | 'rings' | 'dots' | 'stripes' | 'confetti' | 'orbit' | 'grid' | 'waves';
interface Style { shape: Shape; from: string; to: string; ink: string; deco: Deco; big?: string; small?: string; glyph?: string }

const poly = (n: number): [number, number] => [n, 1];

const STYLES: Record<string, Style> = {
  'first-reflex':     { shape: [12, 0.82], from: '#FF8A5B', to: '#E5233B', ink: '#FFFFFF', deco: 'rays', glyph: 'reflex', small: 'first run' },
  'skilled-reflex':   { shape: [24, 0.88], from: '#5A0B16', to: '#FF3D4F', ink: '#FFE08A', deco: 'orbit', glyph: 'reflex', small: '600 rating' },
  'first-memory':     { shape: poly(6), from: '#C4B5FD', to: '#6D43E0', ink: '#FFFFFF', deco: 'dots', glyph: 'memory', small: 'first run' },
  'skilled-memory':   { shape: [6, 0.78], from: '#1E1150', to: '#8B5CF6', ink: '#F5D0FE', deco: 'rings', glyph: 'memory', small: '600 rating' },
  'first-logic':      { shape: poly(4), from: '#7DF3FF', to: '#0784B5', ink: '#04202C', deco: 'grid', glyph: 'logic', small: 'first run' },
  'skilled-logic':    { shape: 'squircle', from: '#052E3D', to: '#14B8D4', ink: '#E6FFFB', deco: 'stripes', glyph: 'logic', small: '600 rating' },
  'first-speed':      { shape: 'banner', from: '#FFE27A', to: '#F59E0B', ink: '#2B1700', deco: 'stripes', glyph: 'speed', small: 'first run' },
  'skilled-speed':    { shape: poly(5), from: '#4A2500', to: '#FFB938', ink: '#FFF7E0', deco: 'waves', glyph: 'speed', small: '600 rating' },
  'first-strategy':   { shape: [8, 0.96, 22.5], from: '#FFC2DF', to: '#E83E8C', ink: '#FFFFFF', deco: 'confetti', glyph: 'strategy', small: 'first run' },
  'skilled-strategy': { shape: [8, 0.76], from: '#3D0A2A', to: '#FF6FB5', ink: '#FFE4F2', deco: 'grid', glyph: 'strategy', small: '600 rating' },
  'streak-3':         { shape: 'flame', from: '#FFD166', to: '#EF476F', ink: '#FFFFFF', deco: 'dots', big: '3', small: 'days' },
  'streak-7':         { shape: 'flame', from: '#B8F2FF', to: '#3B5BFF', ink: '#FFFFFF', deco: 'waves', big: '7', small: 'days' },
  'streak-30':        { shape: [16, 0.72], from: '#FFF3A3', to: '#FF6B00', ink: '#3A0D00', deco: 'rays', big: '30', small: 'days' },
  'streak-100':       { shape: 'crown', from: '#FFF1B8', to: '#C98A00', ink: '#2A1A00', deco: 'confetti', big: '100', small: 'days' },
  'daily-1':          { shape: [20, 0.92], from: '#A7F3D0', to: '#059669', ink: '#022C22', deco: 'rings', big: '1', small: 'daily' },
  'daily-10':         { shape: [10, 0.84], from: '#D9F99D', to: '#4D7C0F', ink: '#FFFFFF', deco: 'orbit', big: '10', small: 'dailies' },
  'daily-30':         { shape: [8, 0.62], from: '#99F6E4', to: '#0F4C75', ink: '#FFFFFF', deco: 'confetti', big: '30', small: 'dailies' },
  'rating-1500':      { shape: 'gem', from: '#F1C7A0', to: '#8C4A23', ink: '#FFFFFF', deco: 'stripes', big: '1500', small: 'rating' },
  'rating-3000':      { shape: 'gem', from: '#F8FAFC', to: '#64748B', ink: '#0F172A', deco: 'grid', big: '3000', small: 'rating' },
  'rating-4500':      { shape: 'gem', from: '#E0F2FE', to: '#7C3AED', ink: '#FFFFFF', deco: 'rays', big: '4500', small: 'rating' },
  'level-5':          { shape: 'shield', from: '#93C5FD', to: '#1D4ED8', ink: '#FFFFFF', deco: 'stripes', big: '5', small: 'level' },
  'level-10':         { shape: 'shield', from: '#FCA5A5', to: '#7F1D1D', ink: '#FFF1C2', deco: 'rays', big: '10', small: 'level' },
  'level-25':         { shape: 'shield', from: '#4B5563', to: '#050505', ink: '#C6FF3D', deco: 'orbit', big: '25', small: 'level' },
  'runs-100':         { shape: 'circle', from: '#E9FFB0', to: '#65A30D', ink: '#132000', deco: 'dots', big: '100', small: 'runs' },
};

const FALLBACK: Style = { shape: 'circle', from: '#C6FF3D', to: '#3DDC97', ink: '#0B0D10', deco: 'rings', big: '★' };

const GLYPHS: Record<string, string> = {
  reflex: '<path d="M20 12a8 8 0 1 1-8-8"/><circle cx="12" cy="12" r="2" fill="currentColor"/>',
  memory: [6, 12, 18].flatMap((y) => [6, 12, 18].map((x) => `<circle cx="${x}" cy="${y}" r="1.7" ${x === 12 && y === 12 ? 'fill="currentColor"' : ''}/>`)).join(''),
  logic: '<path d="M4 14h4v6H4zM10 10h4v10h-4zM16 5h4v15h-4z"/>',
  speed: '<path d="M9 4h6v14H9z" fill="currentColor"/><path d="M4 21h5"/>',
  strategy: '<path d="M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7zM7.5 7.5l9 9"/>',
};

const CX = 200, CY = 180;

function outline(shape: Shape): string {
  if (Array.isArray(shape)) {
    const [n, inner, turn = 0] = shape;
    const count = inner === 1 ? n : n * 2;
    return 'M' + Array.from({ length: count }, (_, i) => {
      const a = (i / count) * Math.PI * 2 - Math.PI / 2 + (turn * Math.PI) / 180;
      const r = 168 * (inner !== 1 && i % 2 ? inner : 1);
      return `${(CX + r * Math.cos(a)).toFixed(1)} ${(CY + r * Math.sin(a)).toFixed(1)}`;
    }).join('L') + 'Z';
  }
  switch (shape) {
    case 'shield': return 'M200 14L344 62V188C344 274 282 326 200 356C118 326 56 274 56 188V62Z';
    case 'flame': return 'M212 10C222 82 340 112 340 218C340 300 278 352 200 352C122 352 60 300 60 222C60 168 92 130 126 106C126 140 138 160 160 168C142 104 166 46 212 10Z';
    case 'crown': return 'M46 330V74L122 140L200 20L278 140L354 74V330Z';
    case 'gem': return 'M108 30H292L364 130L200 354L36 130Z';
    case 'squircle': return 'M200 18C326 18 362 54 362 180S326 342 200 342S38 306 38 180S74 18 200 18Z';
    case 'banner': return 'M54 28H346V340L200 288L54 340Z';
    default: return 'M200 14a166 166 0 1 1-.1 0Z';
  }
}

function decoration(deco: Deco, ink: string): string {
  const range = (n: number) => Array.from({ length: n }, (_, i) => i);
  const s = `stroke="${ink}" fill="none"`;
  switch (deco) {
    case 'rays': return range(18).map((i) => `<path d="M${CX} ${CY}l-14 -230h28z" fill="${ink}" transform="rotate(${i * 20} ${CX} ${CY})"/>`).join('');
    case 'rings': return range(6).map((i) => `<circle cx="${CX}" cy="${CY}" r="${60 + i * 26}" ${s} stroke-width="6"/>`).join('');
    case 'dots': return range(100).map((i) => `<circle cx="${20 + (i % 10) * 40}" cy="${20 + Math.floor(i / 10) * 40}" r="6" fill="${ink}"/>`).join('');
    case 'stripes': return range(14).map((i) => `<path d="M${-260 + i * 56} 400l400 -400h22l-400 400z" fill="${ink}"/>`).join('');
    case 'grid': return range(12).map((i) => `<path d="M${i * 36} 0V400M0 ${i * 36}H400" ${s} stroke-width="4"/>`).join('');
    case 'waves': return range(10).map((i) => `<path d="M0 ${30 + i * 40}q50 -34 100 0t100 0t100 0t100 0" ${s} stroke-width="8"/>`).join('');
    case 'orbit': return range(4).map((i) => `<ellipse cx="${CX}" cy="${CY}" rx="180" ry="64" ${s} stroke-width="5" transform="rotate(${i * 45} ${CX} ${CY})"/>`).join('');
    case 'confetti': return range(46).map((i) => `<rect x="${(i * 97) % 390}" y="${(i * 61) % 360}" width="20" height="8" fill="${ink}" transform="rotate(${i * 47} ${(i * 97) % 390} ${(i * 61) % 360})"/>`).join('');
  }
}

const esc = (t: string) => t.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const FONT = `font-family="'Arial Black','Segoe UI',Roboto,Helvetica,Arial,sans-serif" font-weight="900" text-anchor="middle"`;

export function badgeInfo(id: string) {
  const a = ACHIEVEMENTS.find((x) => x.id === id);
  return { name: a?.name ?? id, requirement: a?.requirement ?? '' };
}

export function badgeSvg(id: string): string {
  const t = STYLES[id] ?? FALLBACK;
  const d = outline(t.shape);
  const { name } = badgeInfo(id);
  // Dark badges get a bright edge so they stand out on the dark screen.
  const rim = id.startsWith('skilled-') || id === 'level-25' ? t.ink : t.from;
  const size = Math.min(30, Math.floor(430 / name.length));
  const center = t.glyph
    ? `<g transform="translate(140 100) scale(5)" color="${t.ink}" fill="none" stroke="${t.ink}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${GLYPHS[t.glyph]}</g>`
    : `<text x="${CX}" y="216" ${FONT} font-size="${(t.big ?? '').length > 3 ? 72 : 110}" fill="${t.ink}">${t.big}</text>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400" width="400" height="400">
<defs><linearGradient id="g-${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${t.from}"/><stop offset="1" stop-color="${t.to}"/></linearGradient><clipPath id="c-${id}"><path d="${d}"/></clipPath></defs>
<path d="${d}" fill="url(#g-${id})"/>
<g clip-path="url(#c-${id})" opacity="0.14">${decoration(t.deco, t.ink)}</g>
<path d="${d}" fill="none" stroke="${rim}" stroke-width="10" stroke-linejoin="round"/>
<path d="${d}" fill="none" stroke="#FFFFFF" stroke-opacity="0.55" stroke-width="3" stroke-linejoin="round" transform="translate(${CX} ${CY}) scale(0.9) translate(${-CX} ${-CY})"/>
${center}
${t.small ? `<text x="${CX}" y="258" ${FONT} font-size="26" fill="${t.ink}">${t.small}</text>` : ''}
<path d="M34 318H366L348 350L366 382H34L52 350Z" fill="#0B0D10" stroke="${rim}" stroke-width="5" stroke-linejoin="round"/>
<text x="${CX}" y="${350 + size * 0.35}" ${FONT} font-size="${size}" fill="#FFFFFF">${esc(name)}</text>
</svg>`;
}

export const svgUrl = (svg: string) => `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
export const badgeUrl = (id: string) => svgUrl(badgeSvg(id));

/** The square picture that gets shared to WhatsApp, Instagram and so on. */
export function shareCardSvg(id: string, player: string): string {
  const t = STYLES[id] ?? FALLBACK;
  const { requirement } = badgeInfo(id);
  const badge = badgeSvg(id).replace('width="400" height="400"', 'x="220" y="180" width="640" height="640"');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 1080" width="1080" height="1080">
<rect width="1080" height="1080" fill="#0B0D10"/>
<circle cx="540" cy="480" r="440" fill="${t.to}" opacity="0.2"/><circle cx="540" cy="480" r="340" fill="${t.from}" opacity="0.14"/>
<text x="540" y="110" ${FONT} font-size="56" fill="#C6FF3D" letter-spacing="8">PULSE</text>
${badge}
<text x="540" y="900" ${FONT} font-size="${Math.min(52, Math.floor(1500 / Math.max(player.length + 16, 1)))}" fill="#FFFFFF">${esc(player)} earned this badge</text>
<text x="540" y="965" ${FONT} font-size="34" fill="#A3ACBB">${esc(requirement)}</text>
</svg>`;
}
