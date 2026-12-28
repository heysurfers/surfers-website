import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { ImageResponse } from 'next/og';
import { WORD, WORD_VIEWBOX } from '@/components/brand';
import { logoSvg } from '@/lib/logo';
import { site } from '@/lib/site';

export const alt = `${site.title}. The Surfers window: the crew on the left, a chat with one of them, and its tasks on the right.`;
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

const src = (svg: string) => `data:image/svg+xml;base64,${Buffer.from(svg).toString('base64')}`;
const asset = (name: string) => readFile(join(process.cwd(), 'src/app', name));

/** The share card: the landing in one picture, the headline, the sun and the app's own window (window.jpg, `make app-window`). */
export default async function OpengraphImage() {
  // The headlines' font (Fraunces, SIL Open Font License, from Google Fonts).
  const [font, picture] = await Promise.all([asset('fonts/Fraunces-Headline.ttf'), asset('window.jpg')]);
  const word = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${WORD_VIEWBOX}"><path fill="#141414" d="${WORD}"/></svg>`;
  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', position: 'relative', background: '#FFFCF7', color: '#141414', fontFamily: 'Fraunces', padding: '34px 0 0 60px' }}>
        <div style={{ position: 'absolute', left: 660, top: 130, width: 600, height: 600, borderRadius: 300, background: '#FF7A2F' }} />
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, height: 48 }}>
          <img src={src(logoSvg('#141414'))} width={42} height={42} alt="" />
          <img src={src(word)} width={114} height={42} alt="" style={{ marginTop: 6 }} />
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', marginTop: 18, fontSize: 66, letterSpacing: '-0.04em', lineHeight: 1.04 }}>
          <div>Your crew of AI agents.</div>
          <div>Work. Personal. All in one.</div>
        </div>
        <div style={{ display: 'flex', position: 'absolute', left: 60, top: 300, width: 1080, height: 624, borderRadius: 14, overflow: 'hidden', boxShadow: '0 24px 60px rgba(20,20,20,.35)' }}>
          <img src={`data:image/jpeg;base64,${picture.toString('base64')}`} width={1080} height={624} alt="" />
          <div style={{ position: 'absolute', left: 17, top: 16, display: 'flex', gap: 8 }}>
            {['#FF5F57', '#FEBC2E', '#28C840'].map((c) => <div key={c} style={{ width: 12, height: 12, borderRadius: 6, background: c }} />)}
          </div>
        </div>
      </div>
    ),
    { ...size, fonts: [{ name: 'Fraunces', data: font, weight: 600, style: 'normal' }] },
  );
}
