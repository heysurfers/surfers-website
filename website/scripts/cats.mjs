// Copies the surfer cats from the Mac app into the site, so the site draws the same faces.
// node scripts/cats.mjs <Mac repo>/app     (make cats MAC=<Mac repo>)
// Reads app/src/ui/cat-svg.tsx and app/src/shared/avatars.ts, draws each cat without the blink, and writes
// src/lib/cat-art.ts (for the share card) and public/cats.svg (the sprite the page's faces use). Run it again when the
// cats change in the app.
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const ts = require('typescript');
const React = require('react');
const { renderToStaticMarkup } = require('react-dom/server');

const appDir = process.argv[2];
if (!appDir || !fs.existsSync(path.join(appDir, 'src/ui/cat-svg.tsx'))) {
  console.error('Usage: node scripts/cats.mjs <Mac repo>/app');
  process.exit(1);
}

/** Loads a TypeScript file of the app as CommonJS, with `deps` standing in for its local imports. */
function load(file, deps) {
  const src = fs.readFileSync(path.join(appDir, file), 'utf8');
  const { outputText } = ts.transpileModule(src, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, jsx: ts.JsxEmit.ReactJSX },
  });
  const mod = { exports: {} };
  const req = (name) => deps[name] ?? require(name);
  new Function('require', 'module', 'exports', outputText)(req, mod, mod.exports);
  return mod.exports;
}

const avatars = load('src/shared/avatars.ts', {});
const { CatSvg } = load('src/ui/cat-svg.tsx', { '../shared/avatars': avatars });

let clip = '';
const art = {};
for (const id of avatars.AVATAR_IDS) {
  const svg = renderToStaticMarkup(React.createElement(CatSvg, { id, noBlink: true }));
  const clipId = svg.match(/<clipPath id="([^"]+)">/)[1];
  clip = svg.match(/<clipPath id="[^"]+">(.*?)<\/clipPath>/)[1];
  art[id] = svg
    .replace(/^.*?<\/defs>/, '')
    .replace(/<\/svg>$/, '')
    .split(`url(#${clipId})`)
    .join('url(#cat-clip)');
}

const out = `// Made by \`make cats\` (scripts/cats.mjs) from the Mac app's cat drawing, app/src/ui/cat-svg.tsx. Do not edit by hand.
export const CAT_VIEWBOX = '16 17 86 86';
/** The head outline every cat is clipped to, as the id "cat-clip". */
export const CAT_CLIP = ${JSON.stringify(clip)};
export const CAT_ART = {
${Object.entries(art).map(([id, s]) => `  ${JSON.stringify(id)}: ${JSON.stringify(s)},`).join('\n')}
} as const;
export type CatId = keyof typeof CAT_ART;
/** The app's own face. */
export const APP_CAT: CatId = ${JSON.stringify(avatars.APP_AVATAR)};
`;
const here = path.dirname(fileURLToPath(import.meta.url));
const dest = path.join(here, '../src/lib/cat-art.ts');
fs.writeFileSync(dest, out);
console.log(`Wrote ${Object.keys(art).length} cats to ${path.relative(process.cwd(), dest)} (${out.length} bytes)`);

// The sprite: each cat once, as <symbol id="cat-…">, for <use href="/cats.svg#cat-…">. A file, so the page's HTML
// stays small and browsers cache the faces.
const sprite = `<svg xmlns="http://www.w3.org/2000/svg"><defs><clipPath id="cat-clip">${clip}</clipPath></defs>${Object.entries(art)
  .map(([id, s]) => `<symbol id="cat-${id}" viewBox="16 17 86 86" overflow="visible">${s}</symbol>`)
  .join('')}</svg>\n`;
fs.writeFileSync(path.join(here, '../public/cats.svg'), sprite);
console.log(`Wrote public/cats.svg (${sprite.length} bytes)`);

// The tab icon and the home-screen icon: the app's own cat on the beach sky, as the app icon (app/scripts/app-icon.ts).
const { ImageResponse } = require('next/og');
const SKY = 'linear-gradient(180deg,#9FD3E8 0%,#F6E3C4 100%)';
const appCat = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="16 17 86 86" width="100" height="100"><defs><clipPath id="cat-clip">${clip}</clipPath></defs>${art[avatars.APP_AVATAR]}</svg>`;
async function png(size, radius) {
  const src = `data:image/svg+xml;base64,${Buffer.from(appCat).toString('base64')}`;
  const tile = React.createElement(
    'div',
    { style: { width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', background: SKY, borderRadius: radius } },
    React.createElement('img', { src, width: size * 0.84, height: size * 0.84 }),
  );
  return Buffer.from(await new ImageResponse(tile, { width: size, height: size }).arrayBuffer());
}
/** An .ico holding one PNG. */
function ico(pngData, size) {
  const head = Buffer.alloc(22);
  head.writeUInt16LE(1, 2); // icon
  head.writeUInt16LE(1, 4); // one image
  head.writeUInt8(size, 6);
  head.writeUInt8(size, 7);
  head.writeUInt16LE(1, 10); // planes
  head.writeUInt16LE(32, 12); // bits per pixel
  head.writeUInt32LE(pngData.length, 14);
  head.writeUInt32LE(22, 18);
  return Buffer.concat([head, pngData]);
}
const appDirOut = path.join(here, '../src/app');
fs.writeFileSync(path.join(appDirOut, 'favicon.ico'), ico(await png(32, 7), 32));
// iOS rounds the corners itself and refuses clear ones, so the touch icon is the whole square.
fs.writeFileSync(path.join(appDirOut, 'apple-icon.png'), await png(180, 0));
console.log('Wrote src/app/favicon.ico (32 px) and src/app/apple-icon.png (180 px)');
