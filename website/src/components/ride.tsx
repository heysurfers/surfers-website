import { LOGO_HEAD, LOGO_TILT, logoEyes } from '@/lib/logo';
import { BOARD, BOARD_BOX, RIDE_BOX, WAKE, WAY } from '@/lib/ride';

/**
 * What is behind the landing, and the end of the page: something faint, like a shadow. The board rides its line once and
 * rests (globals.css). Under the things in between is a part of the line, without the board. `id` is this one's own.
 */
export function Ride({ id, board = false }: { id: string; board?: boolean }) {
  return (
    <div className="ride" aria-hidden="true">
      <div className="spot">
        <svg viewBox={RIDE_BOX}>
          <defs>
            <linearGradient id={`${id}-fade`} gradientUnits="userSpaceOnUse" x1="-60" x2="1010" y1="0" y2="0">
              <stop offset="0" stopColor="#fff" stopOpacity="0" /><stop offset=".4" stopColor="#fff" stopOpacity=".7" /><stop offset=".84" stopColor="#fff" /><stop offset="1" stopColor="#fff" stopOpacity="0" />
            </linearGradient>
            <mask id={`${id}-line`} maskUnits="userSpaceOnUse" x="-200" y="0" width="1500" height="800"><path className="draw" d={WAY} pathLength={100} fill="none" stroke={`url(#${id}-fade)`} strokeWidth={96} /></mask>
          </defs>
          <g mask={`url(#${id}-line)`}><path d={WAKE.body} opacity=".38" /><path d={WAKE.edges} /></g>
        </svg>
        {board && (
          <svg className="board" viewBox={BOARD_BOX} style={{ offsetPath: `path("${WAY}")` }}>
            <path d={BOARD} />
            <g transform="translate(0 -4) scale(.44) translate(-59.5 -64)"><g transform={LOGO_TILT}><path className="cut" d={LOGO_HEAD} />{logoEyes().map(([x, y, w, h]) => <rect key={x} x={x} y={y} width={w} height={h} rx={w / 2} />)}</g></g>
          </svg>
        )}
      </div>
    </div>
  );
}
