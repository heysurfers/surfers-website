import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { ImageResponse } from 'next/og';
import { WORD, WORD_VIEWBOX } from '@/components/brand';
import { logoSvg } from '@/lib/logo';
import { site } from '@/lib/site';

export const alt = `${site.title}. The Surfers window: a chat with one of the crew, and the browser it is using.`;
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

const src = (svg: string) => `data:image/svg+xml;base64,${Buffer.from(svg).toString('base64')}`;
const asset = (name: string) => readFile(join(process.cwd(), 'src/app', name));

/** The share card: the painted sky and the surfer (`make art`) over the app's own window (window.jpg, `make app-window`). */
export default async function OpengraphImage() {
  // The headlines' font (Fraunces, SIL Open Font License, from Google Fonts).
  const [font, picture, sky, surfer] = await Promise.all([asset('fonts/Fraunces-Headline.ttf'), asset('window.jpg'), asset('card-sky.jpg'), asset('card-surfer.png')]);
  const word = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${WORD_VIEWBOX}"><path fill="#1B1411" d="${WORD}"/></svg>`;
  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', position: 'relative', background: '#FFEBC9', color: '#1B1411', fontFamily: 'Fraunces', padding: '40px 0 0 64px' }}>
        <img src={`data:image/jpeg;base64,${sky.toString('base64')}`} width={1486} height={644} alt="" style={{ position: 'absolute', left: -254, top: -14 }} />
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, height: 48 }}>
          <img src={src(logoSvg('#1B1411'))} width={42} height={42} alt="" />
          <img src={src(word)} width={114} height={42} alt="" style={{ marginTop: 6 }} />
        </div>
        <div style={{ display: 'flex', marginTop: 26, fontSize: 76, letterSpacing: '-0.04em', lineHeight: 1 }}>Work. Personal. All in one.</div>
        <div style={{ display: 'flex', position: 'absolute', left: 64, top: 270, width: 1072, height: 661, borderRadius: 14, overflow: 'hidden', boxShadow: '0 24px 60px rgba(90,40,15,.4)' }}>
          <img src={`data:image/jpeg;base64,${picture.toString('base64')}`} width={1072} height={661} alt="" />
          <div style={{ position: 'absolute', left: 17, top: 16, display: 'flex', gap: 8 }}>
            {['#FF5F57', '#FEBC2E', '#28C840'].map((c) => <div key={c} style={{ width: 12, height: 12, borderRadius: 6, background: c }} />)}
          </div>
        </div>
        <img src={`data:image/png;base64,${surfer.toString('base64')}`} width={300} height={197} alt="" style={{ position: 'absolute', left: 832, top: 90 }} />
      </div>
    ),
    { ...size, fonts: [{ name: 'Fraunces', data: font, weight: 600, style: 'normal' }] },
  );
}
