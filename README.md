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

One page about one thing: the app. The landing is almost empty: what it is, the downloads, and the app's own message box with a cat on it. The first question plays once by itself, and two more are yours to try. Further down there is one result per screen (it uses your browser, makes you apps, ships your code, works as a team, comes with you): what you asked, the cat that took it, and what came back, as large as the screen has room for. Then the AIs it runs on, and the downloads again. Everything is set in Instrument Sans.

**Keep it calm.** One picture per screen, few words, room to breathe. The colour comes from the cats and the app, never from the page. What moves plays once, when you reach it, and then rests.

**Nothing scrolls but the page.** The app's lists and chats scroll in the app; here they would catch the wheel whenever the pointer is on them. `capture.mjs` takes that out of the copied styles, so check it with the pointer over a card, not beside it.

**Never scale the app.** Every piece and picture of it is as large on the page as it is in the app, so its text stays sharp. Make room by showing one pane (`scripts/app/window.css`), never with `transform: scale` or `zoom`. The iPhone's pictures are saved at 2 and 3 times the size they are shown.

- `website/src/app/`: the page (`page.tsx`), its styles, layout, icons and the share image (`opengraph-image.tsx`).
- `website/src/lib/site.ts`: the name, description, address and links.
- `website/src/components/`: the wordmark, the downloads, the message box (`ask.tsx`), the other pieces of the app (`window.tsx`), the ride behind it all (`ride.tsx`), the cats (`pose.tsx`, `cat.tsx`, with `eyes.ts` for the looking around and blinking), and a few lines of plain script (`page-script.tsx`) that put the visitor's own system first and, on a phone, share the link instead.

### The ride

Behind the landing, as faint as a shadow, a surfboard comes down the page, turns under the message box, goes up again and leaves its line. `src/lib/ride.ts` has the way it goes; the board and the front of the line follow it at the same pace (`go` and `draw` in `globals.css`), once. It does so again at the end of the page, and parts of the line are under the results in between. `--shade` sets how faint it is, in light and in dark.

### The stars

"Give us a star" in the header and above the footer goes to the app's repo, with how many stars it has. `src/lib/stars.ts` asks GitHub for the number on the server, at most once an hour, so no visitor's browser has to. There is no number until there is a first star, and when GitHub doesn't answer the page keeps the last one it had.

### The questions

- `src/lib/asks.ts`: the three questions. `page.tsx` says which cat takes which.
- `src/lib/film.ts`: plays one. It writes the question, sends it, and puts the app's own screens of the answer in order, marking what is new in each.
- `scripts/app/window.css`: how what is new comes in (`.new`), and what the chat is doing (`data-play`).

Clicking a question that is playing pauses it, and clicking an answer in the chat does what it does in the app. With reduced motion the answers are simply there, and without script there is the empty message box, so give anything new a finished resting state.

### The cats

`website/src/lib/surfers.ts` draws the cats as clean SVG. Their heads are the app's own (`cat-art.ts`), untouched; only the bodies are drawn here. Keep them clean: flat colours, one soft shadow, one warm line. They keep the app company; the app stays the thing you look at.

### The pieces of the app

They are the app itself, not drawings or screenshots: `make app-window` starts the real app on its fake engine with a made-up crew, and copies its markup and the part of its styles that markup uses. Each piece sits in a shadow root, and follows light and dark.

When the app's look changes, refresh them from an up-to-date copy of the Surfers repo:

```sh
(cd <Surfers repo>/app && npm ci && npm run build)
npm i --no-save playwright-core      # once; it drives the Chrome you have
make app-window MAC=<Surfers repo>
make cats MAC=<Surfers repo>         # the cats, the logo and the icons
```

- `website/scripts/app/demo.mjs`: the crew, chats and tasks it shows; `cinema.html` is the website it uses, and `lisbon.html`, `spending.html` and `price-watch.html` are the Apps it makes. All made up; keep it that way.
- `website/scripts/app/capture.mjs`: which screens are copied, as frames of a question or as pieces further down the page.
- `website/scripts/app/window.css`: what the page adds, like taking the window away, or showing one pane on a narrow page.
- `website/scripts/app/phone.mjs` and `SiteShotsTests.swift`: the same crew in the iPhone app, for the pictures in `website/public/iphone/`.
- Don't edit `src/lib/app-window.json`, `src/lib/app-crew.ts`, `src/lib/cat-art.ts`, `src/lib/logo.ts`, `src/app/box.png` or `public/app/` by hand.

### Deploying

The canonical link and share cards use `NEXT_PUBLIC_SITE_URL` if set, else Vercel's production address, else `https://heysurfers.com` (the domain the Mac app's install command uses).

## Contributing

`website/src/app/fonts/InstrumentSans-Regular.ttf` is Instrument Sans (SIL Open Font License) from Google Fonts, to draw the share card. The page loads the same font through `next/font`.

Please don't commit secrets or `.env` files; they're ignored by `.gitignore`.
