/**
 * The ride behind the landing, seen from above: a board comes down, turns at the bottom and goes up again, and the line it
 * leaves stays. Drawn on a page 1180 wide and 800 high whose message box starts at y = 484, so the turn is just under it.
 */
export const RIDE_BOX = '0 0 1180 800';

type Point = [number, number];
const TURNS: [Point, Point, Point][] = [[[40, 400], [170, 668], [450, 668]], [[660, 668], [730, 560], [830, 440]], [[900, 356], [968, 300], [1040, 176]]];
const START: Point = [-140, 120], END: Point = [1064, 134];

/** The way the board goes. */
export const WAY = `M${START}${TURNS.map((t) => `C${t.join(' ')}`).join('')}L${END}`;

/** The board, nose up, round 0, 0, and the box it fits in. */
export const BOARD = 'M0 -92C20 -62 27 -30 27 6C27 44 20 70 12 84C8 90 -8 90 -12 84C-20 70 -27 44 -27 6C-27 -30 -20 -62 0 -92Z';
export const BOARD_BOX = '-30 -92 60 184';

/** The line it leaves, from edge to edge and its two edges alone. It is widest where it is oldest, and ends behind the board. */
export const WAKE = (() => {
  const mid: [x: number, y: number, nx: number, ny: number][] = [];
  let a = START;
  for (const [b, c, d] of TURNS) {
    for (let i = 0; i < 40; i++) {
      const t = i / 40, u = 1 - t;
      const at = (k: 0 | 1) => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k];
      const to = (k: 0 | 1) => 3 * u * u * (b[k] - a[k]) + 6 * u * t * (c[k] - b[k]) + 3 * t * t * (d[k] - c[k]);
      const long = Math.hypot(to(0), to(1));
      mid.push([at(0), at(1), -to(1) / long, to(0) / long]);
    }
    a = d;
  }
  mid.length -= 13;
  /** One long side of the line: `k` says which, and it goes from `old` to `now` away from the middle. */
  const side = (k: 1 | -1, now: number, old: number) => mid.map(([x, y, nx, ny], i) => {
    const by = k * (now + (old - now) * (1 - i / (mid.length - 1)) ** 0.8);
    return `${(x + nx * by).toFixed(1)} ${(y + ny * by).toFixed(1)}`;
  });
  const between = (one: string[], two: string[]) => `M${one.join('L')}L${two.reverse().join('L')}Z`;
  return { body: between(side(1, 15, 46), side(-1, 15, 46)), edges: between(side(1, 15, 46), side(1, 11, 41)) + between(side(-1, 15, 46), side(-1, 11, 41)) };
})();
