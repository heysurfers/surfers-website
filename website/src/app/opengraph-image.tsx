import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { ImageResponse } from 'next/og';
import { site } from '@/lib/site';

export const alt = site.title;
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

/** The share card: the sunset sky, the sun and the headline. */
export default async function OpengraphImage() {
  const icon = await readFile(join(process.cwd(), 'src/app/icon.png'));
  const iconSrc = `data:image/png;base64,${icon.toString('base64')}`;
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
          background: 'linear-gradient(180deg,#BFE4E1 0%,#DDEEDD 34%,#FBE5C9 62%,#FAD2B0 100%)',
          color: '#0F1F1C',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginTop: 64, fontSize: 40, fontWeight: 700 }}>
          <img src={iconSrc} width={56} height={56} alt="" style={{ borderRadius: 28 }} />
          Surfers
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginTop: 36, fontSize: 92, fontWeight: 600, letterSpacing: '-0.045em', lineHeight: 1 }}>
          <span>One chat.</span>
          <span style={{ color: '#E64B23' }}>Many tasks at once.</span>
        </div>
        <div
          style={{
            position: 'absolute',
            left: 360,
            top: 420,
            width: 480,
            height: 480,
            borderRadius: 240,
            background: 'linear-gradient(180deg,#FFB067 0%,#F47A3D 55%,#E64B23 100%)',
          }}
        />
        <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 90, background: '#3E9D88' }} />
        <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 50, background: '#24826E' }} />
      </div>
    ),
    size,
  );
}
