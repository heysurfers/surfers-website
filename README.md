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
- `website/src/components/`: the parts of the page. `hero.tsx` is the top and `showcase.tsx` the crew row, the big live cat and the drawn Mac app inside it; `sections.tsx` everything below, with `flows.tsx` (How it works, for developers and for everyone), `subscriptions.tsx` (your AI plans and their limits, an AI per crew member), `browser.tsx` (crew in Chrome, Ego Lite, Brave, Edge or a sandbox) and `phone.tsx` (the lock screen).
- `website/src/lib/ai-logos.ts`: the logos of the AIs you can connect, the same drawings the Mac app uses (from Lobe Icons, MIT). They are the companies' trademarks, shown only to say which AI you can bring.
- `website/src/lib/site.ts`: the site name, description, address, the download links and the words for the line under the hero button. While a download link is empty its buttons say "coming soon" and are not links, and the hero line says that app is coming; put the link in and they become real download buttons.
- `website/public/cats.svg` (the faces' sprite), `website/src/lib/cat-art.ts`, `website/src/lib/logo.ts` (the black and white logo), `website/src/app/favicon.ico`, `website/src/app/icon.svg` (flips with the browser's theme), `website/src/app/apple-icon.png`: the crew's surfer cats, the logo and the icons, copied from the Mac app's drawing with `make cats MAC=<path to the Mac repo>`. Don't edit them by hand.
- The look is "Etched tide": warm paper, ink type, one orange sun and line engravings. `website/src/lib/art.ts` draws them on canvas through `art.tsx`: the surf (swell, halftone sun, sunset) and reliefs that raise a shape from the app out of the lines (a Mac with a folder, the AI logos, a locked phone), which keep rolling while on screen.
- The app on the page is drawn in HTML, not screenshots: `components/mac/` (styles in `src/app/mac.css`, the Mac app's own light-theme colours). `src/lib/scenes.ts` holds the five crew members' use cases it plays (prompt, reply, the App or task it brings, the answers you can tap). Its width picks the layout: sidebar, chat and side panel; panel over the chat; a rail of faces on phones.
- Cats on the page are alive (`live-cat.tsx`): the app's own drawing from `cat-art.ts`, with the eyes split out so they follow the pointer and blink.
- Reveals, the download bar that rides along and the nav's bar come from `src/components/page-script.tsx`, a few lines of plain script; the page works without it. Everything that moves stops with reduced motion and in hidden tabs.
- "Surfers" is written in Pacifico, the wordmark's font in the Mac app; the italic second line of each headline is Instrument Serif; everything else is Instrument Sans. All load through `next/font`, so the site serves them itself.

### Deploying

The canonical link and share cards use `NEXT_PUBLIC_SITE_URL` if set, else Vercel's production address, else `https://heysurfers.com` (the domain the Mac app's install command uses).

## Contributing

`website/src/app/fonts/InstrumentSans-SemiBold.ttf` is Instrument Sans (SIL Open Font License), used only to draw the share card.

Please don't commit secrets or `.env` files; they're ignored by `.gitignore`.
