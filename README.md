# Surfers sites

The websites for Surfers, a Mac and iPhone app: one chat, many tasks at once.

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
- `website/src/components/`: one file per part of the page.
- `website/src/lib/site.ts`: the site name, description, address, the download links and the words for the line under the hero button. While a download link is empty its buttons say "coming soon" and are not links, and the hero line says that app is coming; put the link in and they become real download buttons.
- `website/public/cats.svg` (the faces' sprite), `website/src/lib/cat-art.ts` (for the share card), `website/src/app/favicon.ico`, `website/src/app/apple-icon.png`: the crew's surfer cats and the icons, copied from the Mac app's drawing with `make cats MAC=<path to the Mac repo>`. Don't edit them by hand.
- The drawn demos move in CSS (`globals.css`); only the pin demo is a client component. `src/components/page-script.tsx` is a few lines of plain script that pause what is off screen, give the nav its bar and replay the hero demo. The page works without it.

### Deploying

The canonical link and share cards use `NEXT_PUBLIC_SITE_URL` if set, else Vercel's production address, else `https://heysurfers.com` (the domain the Mac app's install command uses).

## Contributing

`website/src/app/fonts/InstrumentSans-SemiBold.ttf` is Instrument Sans (SIL Open Font License), used only to draw the share card.

Please don't commit secrets or `.env` files; they're ignored by `.gitignore`.
