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

One page about one thing: the app. The landing says what it is and shows the whole window at work: you ask, it splits the work into tasks, you answer one, you merge one. Under it is the crew, each a button to its chat, and you can click around in the window yourself. Then come five chapters (it uses your browser, makes you apps, ships your code, works as a team, comes with you), each on a colour of its own with a cat beside it: the window stays put and plays the one in the middle of the screen. After that, the AIs it runs on, four close-ups, and the downloads. Headlines are Fraunces, everything you read is Instrument Sans.

**Never scale the app.** Every window, piece and picture of it is as large on the page as it is in the app, so its text stays sharp. Make room by closing the sidebar or showing one pane (`scripts/app/window.css`), never with `transform: scale` or `zoom`. The iPhone's pictures are saved at 2 and 3 times the size they are shown.

- `website/src/app/`: the page (`page.tsx`), its styles, layout, icons and the share image (`opengraph-image.tsx`).
- `website/src/lib/site.ts`: the name, description, address and links. An empty download link shows as "Coming soon"; put the link in and it becomes a button.
- `website/src/components/`: the wordmark, the downloads, the cats (`cat.tsx`, `surfers.tsx`, with `eyes.ts` for the looking around and blinking), the app window and the pieces of it (`window.tsx`), and a few lines of plain script (`page-script.tsx`) that put the visitor's own system first and, on a phone, share the link instead.
- `website/src/lib/ai-logos.ts`: the logos of the AIs you can connect, the same drawings the app uses (from Lobe Icons, MIT). They are the companies' trademarks, shown only to say which AI you can bring.

### What moves

- `src/lib/stories.ts`: the crew under the first window, the chats it goes round by itself, and the chapters.
- `src/lib/film.ts`: plays them. It puts the app's own screens in order, writes the questions, brings a pointer to what gets clicked, and marks what is new in each screen. A story stops the moment somebody picks another one or clicks in the window.
- `scripts/app/window.css`: how what is new comes in (`.new`), and what the window is doing (`data-play`).
- `src/components/window.tsx`: the two windows (`Hero`, `Stage`). `Stage` also decides which chapter is on (`data-at` on the section, which sets its colour).
- Every cat's eyes follow the pointer, and they blink (`eyes.ts`). The rest is CSS at the end of `globals.css`; `rise` parts come up as they are reached (`motion.tsx`).

The pause buttons hold the stories. With reduced motion the finished screens are simply there, and without script the first ones are, so give anything new a finished resting state.

### The cats

`website/src/lib/surfers.ts` draws the cats beside the chapters as clean SVG. Their heads are the app's own (`cat-art.ts`), untouched; only the bodies are drawn here. Keep them clean: flat colours, one soft shadow, one warm line. They keep the app company; the app stays the thing you look at.

### The app window

The window on the page is the app itself, not a drawing or a screenshot: `make app-window` starts the real app on its fake engine with a made-up crew, and copies its markup and the part of its styles that markup uses. It sits in a shadow root, and follows light and dark.

When the app's look changes, refresh it from an up-to-date copy of the Surfers repo:

```sh
(cd <Surfers repo>/app && npm ci && npm run build)
npm i --no-save playwright-core      # once; it drives the Chrome you have
make app-window MAC=<Surfers repo>
make cats MAC=<Surfers repo>         # the cats, the logo and the icons
```

- `website/scripts/app/demo.mjs`: the crew, chats, jobs and code it shows; `cinema.html` and `price-watch.html` are the website and the App in it. All made up; keep it that way.
- `website/scripts/app/capture.mjs`: which screens are copied, as frames of a story or as pieces further down the page.
- `website/scripts/app/window.css`: what the page adds, like closing the sidebar, or one pane in a narrow window.
- `website/scripts/app/phone.mjs` and `SiteShotsTests.swift`: the same crew in the iPhone app, for the pictures in `website/public/iphone/` (`list` is the crew, `chat` is before the answer is tapped, `answered` after).
- Don't edit `src/lib/app-window.json`, `src/lib/app-crew.ts`, `src/lib/cat-art.ts`, `src/lib/logo.ts`, `src/app/window.jpg` or `public/app/` by hand.

### Deploying

The canonical link and share cards use `NEXT_PUBLIC_SITE_URL` if set, else Vercel's production address, else `https://heysurfers.com` (the domain the Mac app's install command uses).

## Contributing

`website/src/app/fonts/Fraunces-Headline` is Fraunces (SIL Open Font License) at one setting (`opsz 144, wght 600, SOFT 100, WONK 1`) from Google Fonts: the `.woff2` for the headlines, the `.ttf` to draw the share card.

Please don't commit secrets or `.env` files; they're ignored by `.gitignore`.
