import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { ImageResponse } from 'next/og';
import { logoSvg } from '@/lib/logo';
import { site } from '@/lib/site';

export const alt = site.title;
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

/** The etched water under the sun: thin lines, darker toward the bottom. */
const WATER = [0.18, 0.24, 0.3, 0.36, 0.42, 0.5, 0.58, 0.66, 0.74];

/** The logo in the card's ink, as an image the card can draw. */
const cat = logoSvg('#16181B');
const catSrc = `data:image/svg+xml;base64,${Buffer.from(cat).toString('base64')}`;

/** The share card, in the site's Etched tide look: warm paper, ink type, the orange sun setting into etched water. */
export default async function OpengraphImage() {
  // The site's font at the headline's weight (Instrument Sans, SIL Open Font License, from Google Fonts).
  const font = await readFile(join(process.cwd(), 'src/app/fonts/InstrumentSans-SemiBold.ttf'));
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          position: 'relative',
          overflow: 'hidden',
          background: '#F3F0E9',
          color: '#16181B',
          fontFamily: 'Instrument Sans',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginTop: 64, fontSize: 40, fontWeight: 600 }}>
          <img src={catSrc} width={56} height={56} alt="" />
          Surfers
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginTop: 36, fontSize: 104, fontWeight: 600, letterSpacing: '-0.05em', lineHeight: 0.98 }}>
          <span>Work. Personal.</span>
          <span style={{ color: '#E64B23' }}>All in one.</span>
        </div>
        <div style={{ position: 'absolute', left: 450, top: 480, width: 300, height: 300, borderRadius: 150, background: '#E64B23' }} />
        <div style={{ position: 'absolute', left: 0, top: 560, width: 1200, height: 70, display: 'flex', flexDirection: 'column', background: '#E8E4DB' }}>
          {WATER.map((o, i) => (
            <div key={i} style={{ height: 1, marginTop: i ? 6 : 4, background: `rgba(22,24,27,${o})` }} />
          ))}
        </div>
      </div>
    ),
    { ...size, fonts: [{ name: 'Instrument Sans', data: font, weight: 600, style: 'normal' }] },
  );
}
