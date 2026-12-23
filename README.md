# Surfers sites

The websites for Surfers, an app for Mac and Windows with an iPhone companion: work, personal, all in one.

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

One page that wears the app's own look: its ink, paper and font (Instrument Sans), light and dark with the system. The cats are the only colour.

- `website/src/app/`: the page (`page.tsx`), its styles, layout, icons and the share image (`opengraph-image.tsx`).
- `website/src/lib/site.ts`: the name, description, address and links. An empty download link shows as "Coming soon"; put the link in and it becomes a button.
- `website/src/components/`: the wordmark, the downloads, the cats (`cat.tsx`, with `use-eyes.ts` for the looking around and blinking), the app window (`window.tsx`) and a few lines of plain script (`page-script.tsx`) that put the visitor's own system first and, on a phone, share the link instead.
- `website/src/lib/ai-logos.ts`: the logos of the AIs you can connect, the same drawings the app uses (from Lobe Icons, MIT). They are the companies' trademarks, shown only to say which AI you can bring.

### The app window

The window on the page is the app itself, not a drawing or a screenshot: `make app-window` starts the real app on its fake engine with a made-up crew, and copies its markup and the part of its styles that markup uses. It sits in a shadow root, so it stays sharp at any size and follows light and dark.

When the app's look changes, refresh it from an up-to-date copy of the Surfers repo:

```sh
(cd <Surfers repo>/app && npm ci && npm run build)
npm i --no-save playwright-core      # once; it drives the Chrome you have
make app-window MAC=<Surfers repo>
make cats MAC=<Surfers repo>         # the cats, the logo and the icons
```

- `website/scripts/app/demo.mjs`: the crew, chats, jobs and code it shows. All made up; keep it that way.
- `website/scripts/app/window.css`: what the page adds, like one pane in a narrow window.
- `website/scripts/app/phone.mjs` and `SiteShotsTests.swift`: the same crew in the iPhone app, for the pictures in `website/public/iphone/`.
- Don't edit `src/lib/app-window.json`, `src/lib/app-crew.ts`, `src/lib/cat-art.ts`, `src/lib/logo.ts` or `public/app/` by hand.

### Deploying

The canonical link and share cards use `NEXT_PUBLIC_SITE_URL` if set, else Vercel's production address, else `https://heysurfers.com` (the domain the Mac app's install command uses).

## Contributing

`website/src/app/fonts/InstrumentSans-SemiBold.ttf` is Instrument Sans (SIL Open Font License), used only to draw the share card.

Please don't commit secrets or `.env` files; they're ignored by `.gitignore`.
