import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { ImageResponse } from 'next/og';
import { WORD, WORD_VIEWBOX } from '@/components/brand';
import { CAT_CLIP } from '@/lib/cat-art';
import { LOGO_TILT, LOGO_VIEWBOX, logoPath, logoSvg } from '@/lib/logo';
import { BOARD, RIDE_BOX, WAKE } from '@/lib/ride';
import { site } from '@/lib/site';
import { sit } from '@/lib/surfers';

export const alt = `${site.title}. A cat sits on the Surfers message box, which says: Plan our week in Lisbon. We like food, trams and the sea.`;
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

const INK = '#171717', TOP = 448;
const svg = (box: string, inside: string) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${box}">${inside}</svg>`;
const src = (text: string) => `data:image/svg+xml;base64,${Buffer.from(text).toString('base64')}`;
const asset = (name: string) => readFile(join(process.cwd(), 'src/app', name));

/** The ride behind the landing (lib/ride.ts), with the board at rest. */
const RIDE = svg(RIDE_BOX, `<defs><linearGradient id="f" gradientUnits="userSpaceOnUse" x1="-60" x2="1010" y1="0" y2="0"><stop offset="0" stop-color="#F0F0F0" stop-opacity="0"/><stop offset=".84" stop-color="#F0F0F0"/><stop offset="1" stop-color="#F0F0F0" stop-opacity="0"/></linearGradient></defs>`
  + `<path d="${WAKE.body}" fill="url(#f)"/><g transform="translate(1064 134) rotate(30) scale(1.08)"><path d="${BOARD}" fill="#E9E9E9"/><svg x="-19" y="-24" width="38" height="38" viewBox="${LOGO_VIEWBOX}"><path transform="${LOGO_TILT}" fill="#FFF" fill-rule="evenodd" d="${logoPath()}"/></svg></g>`);

/** The share card: the landing in one picture. The message box is the app's own (box.png, `make app-window`). */
export default async function OpengraphImage() {
  // Instrument Sans, SIL Open Font License, from Google Fonts.
  const [font, box] = await Promise.all([asset('fonts/InstrumentSans-Regular.ttf'), asset('box.png')]);
  const cat = sit('orange').replace('<style>', `<defs><clipPath id="cat-clip">${CAT_CLIP}</clipPath></defs><style>`);
  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', position: 'relative', background: '#FFFFFF', color: INK, fontFamily: 'Instrument Sans' }}>
        <img src={src(RIDE)} width={1180} height={800} alt="" style={{ position: 'absolute', left: 10, top: TOP - 484 }} />
        <div style={{ position: 'absolute', left: 48, top: 38, display: 'flex', alignItems: 'center', gap: 12, height: 48 }}>
          <img src={src(logoSvg(INK))} width={40} height={40} alt="" />
          <img src={src(svg(WORD_VIEWBOX, `<path fill="${INK}" d="${WORD}"/>`))} width={114} height={42} alt="" style={{ marginTop: 6 }} />
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginTop: 142, fontSize: 68, letterSpacing: '-0.03em', lineHeight: 1.14 }}>
          <div>Your crew of AI agents.</div>
          <div style={{ color: '#62605C' }}>Work. Personal. All in one.</div>
        </div>
        <div style={{ position: 'absolute', left: 200, top: TOP, display: 'flex', borderRadius: 26, border: '1px solid #DEDCD8', overflow: 'hidden' }}>
          <img src={`data:image/png;base64,${box.toString('base64')}`} width={800} height={47} alt="" />
        </div>
        <img src={src(cat)} width={116} height={116} alt="" style={{ position: 'absolute', left: 782, top: TOP - 111 }} />
      </div>
    ),
    { ...size, fonts: [{ name: 'Instrument Sans', data: font, weight: 400, style: 'normal' }] },
  );
}
