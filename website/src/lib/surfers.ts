/**
 * The cats beside the chapters: the app's own heads (cat-art.ts, untouched) on bodies drawn to match, as SVG. Every part
 * is a flat colour, its markings, a soft shadow along the lower edge and one warm line round it. They need the outline
 * "cat-clip" on the page (CatClip).
 */
import { CAT_ART, CAT_CLIP, type CatId } from './cat-art';

type Coat = { art: CatId; coat: string; tip: string; paw: string; bib?: string; bars?: string };

const INK = '#3B1F16', SHADE = '#E6BBA5', LINE = 4.6;

/** tip: the end of the tail · bib and bars: chest and stripes. */
const COATS = {
  calico: { art: 'calico', coat: '#FFFAF3', tip: '#3A3230', paw: '#FFFAF3' },
  orange: { art: 'orange-tabby', coat: '#F59B49', tip: '#D36F28', paw: '#FFEEDB', bib: '#FFEEDB', bars: '#D3691F' },
  siamese: { art: 'siamese', coat: '#F7ECDF', tip: '#5B4437', paw: '#6B5142' },
  silver: { art: 'silver-tabby', coat: '#CFD5DD', tip: '#5D6573', paw: '#F7F8FB', bib: '#F7F8FB', bars: '#5D6573' },
  grey: { art: 'british-shorthair', coat: '#8F9AB1', tip: '#77829A', paw: '#A3AEC4' },
  coon: { art: 'maine-coon', coat: '#A57F5B', tip: '#5C3F2B', paw: '#F3EAD7', bib: '#F3EAD7', bars: '#5C3F2B' },
  abyssinian: { art: 'abyssinian', coat: '#CB734A', tip: '#7E3A22', paw: '#EBB98F', bib: '#EBB98F' },
} satisfies Record<string, Coat>;

const EYES = /<rect x="54\.2"[^>]*><\/rect><rect x="76\.0"[^>]*><\/rect>/;
const BOX = 'x="-100" y="-100" width="1300" height="700"';

/** A pen for one drawing. `name` keeps its ids apart from the other drawings on the page. */
function pen(name: string) {
  const outline = CAT_CLIP.match(/d="([^"]+)"/)![1];
  let ids = 0;
  const id = () => `${name}${ids++}`;

  /** `line` is what goes round it instead of its own edge; the shadow is what is left when the shape moves by dx, dy. */
  const part = (d: string, o: { fill: string; marks?: string; line?: string; dx?: number; dy?: number }) => {
    const n = id();
    return `<clipPath id="${n}"><path d="${d}"/></clipPath><mask id="${n}m" maskUnits="userSpaceOnUse" ${BOX}><rect ${BOX} fill="#fff"/><path d="${d}" transform="translate(${o.dx ?? -3} ${o.dy ?? -10})"/></mask>`
      + `<g clip-path="url(#${n})"><path d="${d}" fill="${o.fill}"/>${o.marks ?? ''}<rect ${BOX} class="sh" mask="url(#${n}m)"/></g>${o.line ?? `<path d="${d}" class="ln"/>`}`;
  };
  /** The shadow a head throws on what is under it. */
  const under = (x: number, y: number, size: number) => `<path d="${outline}" transform="translate(${x} ${y}) scale(${size}) translate(-60 -64)" class="sh"/>`;

  const head = (c: Coat, x: number, y: number, size: number) => {
    const n = id(), art = CAT_ART[c.art], tilt = 'rotate(-3.2 60 66)';
    return `<g transform="translate(${x} ${y}) scale(${size}) translate(-60 -64)"><g transform="${tilt}"><path d="${outline}" class="ln" style="stroke-width:${((LINE * 2) / size).toFixed(2)}"/>`
      + `<mask id="${n}" maskUnits="userSpaceOnUse" x="0" y="0" width="120" height="120"><path d="M0 0H120V120H0Z" fill="#fff"/><path d="${outline}" transform="translate(-1.4 -5)"/></mask>`
      + `<g clip-path="url(#cat-clip)"><g transform="rotate(3.2 60 66)">${art.replace(EYES, '')}</g><path d="M0 0H120V120H0Z" class="sh" mask="url(#${n})"/></g>`
      + `<g class="eyes"><g class="lids">${art.match(EYES)![0]}</g></g></g></g>`;
  };

  const tail = (c: Coat, d: string, wide: number, tip: number) => {
    const stroke = (colour: string, more = '') => `<path d="${d}" fill="none" stroke="${colour}" stroke-width="${wide}" stroke-linecap="round"${more}/>`;
    return `<g class="tail"><path d="${d}" class="ln" style="stroke-width:${wide + LINE * 2}"/>${stroke(c.coat)}${stroke(c.tip, ` pathLength="100" stroke-dasharray="${tip} 200" stroke-dashoffset="${tip - 100}"`)}</g>`;
  };

  /** Sitting up. */
  const sitting = (c: Coat, x: number, y: number, flip = false) => {
    const body = 'M-30 -96 C-44 -70 -54 -40 -50 -14 C-49 -2 -40 2 -28 2 L30 2 C42 2 50 -2 51 -14 C54 -40 44 -70 30 -96Z';
    const marks = (c.bib ? `<path d="M-22 -110 C-26 -74 -18 -50 0 -44 C18 -50 26 -74 22 -110Z" fill="${c.bib}"/>` : '')
      + (c.bars ? `<path d="M-56 -48q14 -2 20 4M-58 -30q14 -2 20 4M56 -48q-14 -2 -20 4M58 -30q-14 -2 -20 4" stroke="${c.bars}" stroke-width="6" stroke-linecap="round" fill="none"/>` : '') + under(2, -122, 1.5);
    const paw = (p: number) => {
      const d = `M${p - 13} -26 C${p - 14} -16 ${p - 17} -10 ${p - 17} -3 C${p - 17} 4 ${p - 12} 6 ${p - 6} 6 L${p + 6} 6 C${p + 12} 6 ${p + 17} 4 ${p + 17} -3 C${p + 17} -10 ${p + 14} -16 ${p + 13} -26`;
      return part(`${d}Z`, { fill: c.paw, dy: -3, line: `<path d="${d}" class="ln"/><path d="M${p - 4} 4.500v-6M${p + 5} 4.500v-6" class="ln toe"/>` });
    };
    return `<g transform="translate(${x} ${y})${flip ? ' scale(-1 1)' : ''}">${tail(c, 'M-36 -14 C-70 -8 -88 -30 -82 -58 C-79 -72 -66 -74 -62 -66', 17, 28)}${part(body, { fill: c.coat, marks, dy: -9 })}${paw(-17)}${paw(18)}${head(c, 2, -132, 1.52)}</g>`;
  };

  /** Everything tucked in, like a loaf of bread. */
  const loaf = (c: Coat, x: number, y: number, flip = false) => {
    const body = 'M-86 -34 C-88 -66 -58 -82 -20 -82 C28 -82 74 -70 78 -34 C80 -8 70 4 50 4 L-62 4 C-80 4 -86 -10 -86 -34Z';
    const marks = (c.bars ? `<path d="M-44 -92q-2 18 4 28M-24 -94q-2 18 4 30M-64 -84q-2 16 6 26" stroke="${c.bars}" stroke-width="7" stroke-linecap="round" fill="none"/>` : '')
      + (c.bib ? `<path d="M10 10 C6 -30 60 -40 84 -20 L84 10Z" fill="${c.bib}"/>` : '') + under(36, -72, 1.5);
    return `<g transform="translate(${x} ${y})${flip ? ' scale(-1 1)' : ''}">${part(body, { fill: c.coat, marks, dy: -9 })}<path d="M20 4 C18 -10 40 -12 42 2M46 3 C46 -10 66 -11 66 1" class="ln" style="fill:${c.paw}"/>`
      + `<path d="M-80 -18 C-66 -4 -40 -2 -18 -4 C-6 -5 -4 6 -16 6 C-44 8 -76 6 -84 -8Z" class="ln" style="fill:${c.tip}"/>${head(c, 36, -82, 1.52)}</g>`;
  };

  const svg = (box: string, inside: string) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${box}"><style>.ln{fill:none;stroke:${INK};stroke-width:${LINE};stroke-linejoin:round;stroke-linecap:round}.toe{stroke-width:3}.sh{fill:${SHADE};mix-blend-mode:multiply}</style>`
    + `${inside}</svg>`;

  return { sitting, loaf, svg };
}

type Who = keyof typeof COATS;
const one = (name: string, box: string, draw: (p: ReturnType<typeof pen>) => string) => { const p = pen(name); return p.svg(box, draw(p)); };
/** Each pose stands on y = 6, in the same box. */
export const sit = (w: Who, flip = false) => one(`s${w}${flip ? 'f' : ''}`, '-104 -200 208 208', (p) => p.sitting(COATS[w], 8, 0, flip));
export const lie = (w: Who, flip = false) => one(`l${w}${flip ? 'f' : ''}`, '-104 -164 208 172', (p) => p.loaf(COATS[w], flip ? 6 : -6, 2, flip));
export const pair = (a: Who, b: Who) => one(`d${a}${b}`, '-150 -200 300 208', (p) => p.sitting(COATS[a], -58, 0) + p.loaf(COATS[b], 66, 2, true));
