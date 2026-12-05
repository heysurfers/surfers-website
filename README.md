# Surfers sites

The websites for Surfers, a Mac and iPhone app: work, personal, all in one.

This repo is a small monorepo using npm workspaces. Each site lives in its own folder:

| Folder     | What it is                                  |
| ---------- | ------------------------------------------- |
| `website/` | The landing page (Next.js, App Router, TypeScript) |

A `docs/` site can be added later as another workspace (add it to `workspaces` in `package.json`).

## Getting started

Needs Node.js 20.9 or newer (see `.nvmrc`).

```sh
npm install      # or: make install
npm run dev      # or: make dev, then open http://localhost:3000
```

## Scripts

Run from the repo root, with `npm run <name>` or `make <name>`:

| Script      | What it does                          |
| ----------- | ------------------------------------- |
| `dev`       | Runs the website with hot reload      |
| `build`     | Production build of the website       |
| `start`     | Serves the production build           |
| `lint`      | ESLint across every site              |
| `typecheck` | TypeScript check across every site    |

`make check` runs lint, typecheck and build together.

## The website

- `website/src/app/`: layout (fonts, metadata), the page, global styles, icons and the share image (`opengraph-image.tsx`).
- `website/src/components/`: the parts of the page. `hero.tsx` is the top, `crew.tsx` the crew picker and Mac app inside it, `sections.tsx` everything below, `steps.tsx` the three steps of How it works.
- `website/src/lib/ai-logos.ts`: the logos of the AIs you can connect, the same drawings the Mac app uses (from Lobe Icons, MIT). They are the companies' trademarks, shown only to say which AI you can bring.
- `website/src/lib/site.ts`: the site name, description, address, the download links and the words for the line under the hero button. While a download link is empty its buttons say "coming soon" and are not links, and the hero line says that app is coming; put the link in and they become real download buttons.
- `website/public/cats.svg` (the faces' sprite), `website/src/lib/cat-art.ts`, `website/src/lib/logo.ts` (the black and white logo), `website/src/app/favicon.ico`, `website/src/app/icon.svg` (flips with the browser's theme), `website/src/app/apple-icon.png`: the crew's surfer cats, the logo and the icons, copied from the Mac app's drawing with `make cats MAC=<path to the Mac repo>`. Don't edit them by hand.
- The look is "Etched tide": warm paper, ink type, one orange sun and line engravings (swell, contours, flow, ripples, halftone, sunset). The engravings are drawn on canvas by `website/src/lib/art.ts` through `art.tsx`, fresh for each panel's size and the same on every visit (each panel has a seed). Without JavaScript the panels are plain paper.
- `website/public/shots/`: real screenshots of the Mac app (light appearance, 1280x800 at 2x, taken on the app's fake engine), shown in the hero, the Work and Personal cards and How it works. `task-thread.webp` and `job-tracker.webp` are crops of the task and App shots.
- The crew picker (`crew.tsx`), the steps (`steps.tsx`) and the engravings are the client components. Reveals are CSS only (`globals.css`), and `src/components/page-script.tsx` is a few lines of plain script that mark a hidden tab and give the nav its bar. The page works without it.
- "Surfers" is written in Pacifico, the wordmark's font in the Mac app; the italic second line of each headline is Instrument Serif; everything else is Instrument Sans. All load through `next/font`, so the site serves them itself.

### Deploying

The canonical link and share cards use `NEXT_PUBLIC_SITE_URL` if set, else Vercel's production address, else `https://heysurfers.com` (the domain the Mac app's install command uses).

## Contributing

`website/src/app/fonts/InstrumentSans-SemiBold.ttf` is Instrument Sans (SIL Open Font License), used only to draw the share card.

Please don't commit secrets or `.env` files; they're ignored by `.gitignore`.
