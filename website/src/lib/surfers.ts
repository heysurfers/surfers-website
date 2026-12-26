/**
 * The surfers: the app's own cat heads (cat-art.ts, untouched) on bodies drawn to match, as SVG. Every part is a flat
 * colour, its markings, a soft shadow along the lower edge and one warm line round it. They need the outline "cat-clip"
 * on the page (CatClip). `make art` also turns the mascot into the share card's picture.
 */
type Heads = Record<string, string>;
type Coat = { art: string; coat: string; far: string; tip: string; paw: string; back?: string; rump?: string; bib?: string; bars?: string };

const INK = '#3B1F16', SHADE = '#E6BBA5', LINE = 4.6;
const TEAL = '#319A86', RAIL = '#1B6A5E', ORANGE = '#F0673A', CREAM = '#FFF1DA';

/** far: legs on the other side · tip: the end of the tail · bib and bars: chest and stripes · back and rump: patches. */
const COATS = {
  calico: { art: 'calico', coat: '#FFFAF3', far: '#EBD3C3', tip: '#3A3230', paw: '#FFFAF3', back: '#EC8B3C', rump: '#3A3230' },
  orange: { art: 'orange-tabby', coat: '#F59B49', far: '#D97E37', tip: '#D36F28', paw: '#FFEEDB', bib: '#FFEEDB', bars: '#D3691F' },
  siamese: { art: 'siamese', coat: '#F7ECDF', far: '#DCC8B8', tip: '#5B4437', paw: '#6B5142' },
  silver: { art: 'silver-tabby', coat: '#CFD5DD', far: '#B3BAC6', tip: '#5D6573', paw: '#F7F8FB', bib: '#F7F8FB', bars: '#5D6573' },
  grey: { art: 'british-shorthair', coat: '#8F9AB1', far: '#77829A', tip: '#77829A', paw: '#A3AEC4' },
  coon: { art: 'maine-coon', coat: '#A57F5B', far: '#89664A', tip: '#5C3F2B', paw: '#F3EAD7', bib: '#F3EAD7', bars: '#5C3F2B' },
} satisfies Record<string, Coat>;

const EYES = /<rect x="54\.2"[^>]*><\/rect><rect x="76\.0"[^>]*><\/rect>/;
const BOX = 'x="-100" y="-100" width="1300" height="700"';

/** A pen for one drawing. `name` keeps its ids apart from the other drawings on the page. */
function pen(name: string, heads: Heads, clip: string) {
  const outline = clip.match(/d="([^"]+)"/)![1];
  let ids = 0;
  const id = () => `${name}${ids++}`;

  /** `line` is what goes round it instead of its own edge; the shadow is what is left when the shape moves by dx, dy. */
  const part = (d: string, o: { fill: string; marks?: string; line?: string; dx?: number; dy?: number; hip?: boolean }) => {
    const n = id();
    return `<clipPath id="${n}"><path d="${d}"/></clipPath><mask id="${n}m" maskUnits="userSpaceOnUse" ${BOX}><rect ${BOX} fill="#fff"/><path d="${d}" transform="translate(${o.dx ?? -3} ${o.dy ?? -10})"/></mask>`
      + `<g clip-path="url(#${n})"><path d="${d}" fill="${o.fill}"/>${o.marks ?? ''}<rect ${BOX} class="sh"${o.hip ? ` style="fill:url(#${name}hip)"` : ''} mask="url(#${n}m)"/></g>${o.line ?? `<path d="${d}" class="ln"/>`}`;
  };
  /** The shadow a head throws on what is under it. */
  const under = (x: number, y: number, size: number) => `<path d="${outline}" transform="translate(${x} ${y}) scale(${size}) translate(-60 -64)" class="sh"/>`;

  const head = (c: Coat, x: number, y: number, size: number, turn = 0) => {
    const n = id(), art = heads[c.art], tilt = 'rotate(-3.2 60 66)';
    return `<g transform="translate(${x} ${y}) rotate(${turn}) scale(${size}) translate(-60 -64)"><g transform="${tilt}"><path d="${outline}" class="ln" style="stroke-width:${((LINE * 2) / size).toFixed(2)}"/>`
      + `<mask id="${n}" maskUnits="userSpaceOnUse" x="0" y="0" width="120" height="120"><path d="M0 0H120V120H0Z" fill="#fff"/><path d="${outline}" transform="translate(-1.4 -5)"/></mask>`
      + `<g clip-path="url(#cat-clip)"><g transform="rotate(3.2 60 66)">${art.replace(EYES, '')}</g><path d="M0 0H120V120H0Z" class="sh" mask="url(#${n})"/></g>`
      + `<g class="eyes"><g class="lids">${art.match(EYES)![0]}</g></g></g></g>`;
  };

  const tail = (c: Coat, d: string, wide: number, tip: number) => {
    const stroke = (colour: string, more = '') => `<path d="${d}" fill="none" stroke="${colour}" stroke-width="${wide}" stroke-linecap="round"${more}/>`;
    return `<g class="tail"><path d="${d}" class="ln" style="stroke-width:${wide + LINE * 2}"/>${stroke(c.coat)}${stroke(c.tip, ` pathLength="100" stroke-dasharray="${tip} 200" stroke-dashoffset="${tip - 100}"`)}</g>`;
  };

  /** From the hip (x, y0) to the board (y1), its foot `k` ahead. Its line starts below the hip, so it grows out of the body. */
  const leg = (c: Coat, x: number, y0: number, y1: number, wide: number, k: number, far = false) => {
    const l = x - wide / 2, r = x + wide / 2;
    const d = `M${l} ${y0} C${l + k * 0.3} ${y0 + 18} ${l + k} ${y1 - 32} ${l + k - 1} ${y1 - 13} C${l + k - 2} ${y1 - 3} ${l + k + 3} ${y1} ${l + k + 9} ${y1} L${r + k + 6} ${y1} C${r + k + 15} ${y1} ${r + k + 15} ${y1 - 17} ${r + k + 3} ${y1 - 19} C${r + k} ${y1 - 32} ${r + k * 0.3} ${y0 + 18} ${r} ${y0}`;
    const line = `<path d="${d}" class="ln"${far ? '' : ' pathLength="100" stroke-dasharray="88 100" stroke-dashoffset="-6"'}/><path d="M${r + k - 5} ${y1 - 1.5}v-6.500M${r + k + 4} ${y1 - 2}v-6.500" class="ln toe"/>`;
    return part(`${d}Z`, { fill: far ? c.far : c.coat, dx: -5, dy: -2, hip: !far, line });
  };

  /** On all fours, looking where it is going. */
  const standing = (c: Coat) => {
    const body = 'M276 160 C240 148 190 148 160 168 C128 190 118 230 130 258 C140 272 160 272 178 266 C210 273 246 273 278 266 C308 268 332 254 338 226 C342 200 332 176 314 164Z';
    const marks = `<path d="M176 130 C172 178 192 204 218 200 C246 196 258 172 250 130Z" fill="${c.back}"/><path d="M112 236 C120 214 150 212 158 190 C162 172 150 158 132 158 L96 190Z" fill="${c.rump}"/>${under(298, 146, 2.06)}`;
    return tail(c, 'M138 200 C100 194 80 164 88 130 C93 112 110 107 117 118', 21, 26) + leg(c, 212, 232, 287, 32, -4, true) + leg(c, 330, 226, 284, 31, 20, true)
      + part(body, { fill: c.coat, marks, dy: -12 }) + leg(c, 162, 238, 300, 40, -15) + leg(c, 288, 236, 302, 36, 8) + head(c, 300, 132, 2.08, -3);
  };

  /** Sitting up, `up` higher or lower than the next one. */
  const sitting = (c: Coat, x: number, y: number, flip = false, up = 0) => {
    const body = 'M-30 -96 C-44 -70 -54 -40 -50 -14 C-49 -2 -40 2 -28 2 L30 2 C42 2 50 -2 51 -14 C54 -40 44 -70 30 -96Z';
    const marks = (c.bib ? `<path d="M-22 -110 C-26 -74 -18 -50 0 -44 C18 -50 26 -74 22 -110Z" fill="${c.bib}"/>` : '')
      + (c.bars ? `<path d="M-56 -48q14 -2 20 4M-58 -30q14 -2 20 4M56 -48q-14 -2 -20 4M58 -30q-14 -2 -20 4" stroke="${c.bars}" stroke-width="6" stroke-linecap="round" fill="none"/>` : '') + under(2, -122 - up, 1.5);
    const paw = (p: number) => {
      const d = `M${p - 13} -26 C${p - 14} -16 ${p - 17} -10 ${p - 17} -3 C${p - 17} 4 ${p - 12} 6 ${p - 6} 6 L${p + 6} 6 C${p + 12} 6 ${p + 17} 4 ${p + 17} -3 C${p + 17} -10 ${p + 14} -16 ${p + 13} -26`;
      return part(`${d}Z`, { fill: c.paw, dy: -3, line: `<path d="${d}" class="ln"/><path d="M${p - 4} 4.500v-6M${p + 5} 4.500v-6" class="ln toe"/>` });
    };
    return `<g transform="translate(${x} ${y})${flip ? ' scale(-1 1)' : ''}">${tail(c, 'M-36 -14 C-70 -8 -88 -30 -82 -58 C-79 -72 -66 -74 -62 -66', 17, 28)}${part(body, { fill: c.coat, marks, dy: -9 })}${paw(-17)}${paw(18)}${head(c, 2, -132 - up, 1.52)}</g>`;
  };

  /** Everything tucked in, like a loaf of bread. */
  const loaf = (c: Coat, x: number, y: number, flip = false) => {
    const body = 'M-86 -34 C-88 -66 -58 -82 -20 -82 C28 -82 74 -70 78 -34 C80 -8 70 4 50 4 L-62 4 C-80 4 -86 -10 -86 -34Z';
    const marks = (c.bars ? `<path d="M-44 -92q-2 18 4 28M-24 -94q-2 18 4 30M-64 -84q-2 16 6 26" stroke="${c.bars}" stroke-width="7" stroke-linecap="round" fill="none"/>` : '')
      + (c.bib ? `<path d="M10 10 C6 -30 60 -40 84 -20 L84 10Z" fill="${c.bib}"/>` : '') + under(36, -72, 1.5);
    return `<g transform="translate(${x} ${y})${flip ? ' scale(-1 1)' : ''}">${part(body, { fill: c.coat, marks, dy: -9 })}<path d="M20 4 C18 -10 40 -12 42 2M46 3 C46 -10 66 -11 66 1" class="ln" style="fill:${c.paw}"/>`
      + `<path d="M-80 -18 C-66 -4 -40 -2 -18 -4 C-6 -5 -4 6 -16 6 C-44 8 -76 6 -84 -8Z" class="ln" style="fill:${c.tip}"/>${head(c, 36, -82, 1.52)}</g>`;
  };

  /** A board from a little above: its deck, and the same shape again under it for how thick it is. */
  const board = (deck: string, thick: number, bands: string, stringer: string) => `<path d="${deck}" transform="translate(-1 ${thick})" class="ln" style="fill:${RAIL}"/>`
    + part(deck, { fill: TEAL, dx: 0, dy: -7, marks: `<path d="${bands}" fill="${ORANGE}"/><path d="${stringer}" stroke="${CREAM}" stroke-width="6.500" fill="none"/>` });

  /** The cloud it cuts through, thrown up behind the board. */
  const spray = () => part('M372 318 C330 346 236 372 146 370 C92 370 40 362 8 346 C-22 350 -44 326 -28 306 C-46 288 -24 260 0 270 C10 252 42 256 44 280 C62 276 76 292 70 308 C86 300 106 308 108 324 C124 312 148 316 154 332 C168 320 192 322 198 334 C214 322 236 324 244 332 C262 320 280 322 288 328 C312 328 344 326 372 318Z', { fill: '#FFF6E8', dx: 4, dy: -13 })
    + '<path d="M2 292C-8 296 -8 310 4 312M42 306C34 312 38 326 50 326M98 340C92 346 98 356 108 354M176 346C172 352 178 358 186 356" class="ln toe" style="stroke:#D9A183"/>'
    + [[-46, 252, 8], [-22, 232, 5], [-62, 280, 5]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" class="ln" style="fill:#FFF6E8;stroke-width:3.6"/>`).join('');

  const svg = (box: string, inside: string) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${box}"><style>.ln{fill:none;stroke:${INK};stroke-width:${LINE};stroke-linejoin:round;stroke-linecap:round}.toe{stroke-width:3}.sh{fill:${SHADE};mix-blend-mode:multiply}</style>`
    + `<linearGradient id="${name}hip" gradientUnits="userSpaceOnUse" x1="0" y1="250" x2="0" y2="278"><stop stop-color="${SHADE}" stop-opacity="0"/><stop offset="1" stop-color="${SHADE}"/></linearGradient>${inside}</svg>`;

  return { standing, sitting, loaf, board, spray, svg };
}

/** The mascot: the calico on its board, on its way down a cloud. */
export function surferSvg(heads: Heads, clip: string) {
  const p = pen('surfer', heads, clip);
  const board = p.board('M24 300 C110 284 330 280 436 276 C462 274 472 281 458 289 C404 318 130 332 42 318 C22 314 12 304 24 300Z', 9, 'M392 262C402 286 404 306 400 330L424 326C428 304 424 282 414 262ZM72 270C62 290 62 310 70 334L88 334C80 312 80 290 90 270Z', 'M0 309C140 298 330 293 480 281');
  return p.svg('0 34 552 362', `<g transform="translate(476 0) scale(-1 1) rotate(6 240 300)">${board}${p.standing(COATS.calico)}${p.spray()}</g>`);
}

/** The rest of the crew, side by side on one long board. */
export function crewSvg(heads: Heads, clip: string) {
  const p = pen('crew', heads, clip);
  const board = p.board('M40 262 C120 238 300 232 520 232 C740 232 920 238 1000 262 C1008 268 1002 276 990 279 C900 296 720 300 520 300 C320 300 140 296 50 279 C38 276 32 268 40 262Z', 14, 'M118 220C108 250 108 280 118 310L142 310C132 280 132 250 142 220ZM922 220C932 250 932 280 922 310L898 310C908 280 908 250 898 220Z', 'M20 268C200 262 840 262 1020 268');
  return p.svg('26 64 988 256', board + p.sitting(COATS.siamese, 204, 262) + p.loaf(COATS.silver, 366, 266) + p.sitting(COATS.orange, 560, 262, false, 4) + p.loaf(COATS.grey, 722, 266, true) + p.sitting(COATS.coon, 872, 262, true));
}
