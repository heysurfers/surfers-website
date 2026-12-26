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

One page about one thing: the app. Its own window sits under the headline and plays five short stories (it uses your browser, makes you an app, ships your code, works as a team, comes with you on the phone), then you can click around in it. Below are three smaller pieces of the app, and the downloads. A painted sunset lies behind the first screen, with a surfing cat in front of the sun: golden hour when the system is light, the last of the light when it is dark. Headlines are Fraunces, everything you read is Instrument Sans.

- `website/src/app/`: the page (`page.tsx`), its styles, layout, icons and the share image (`opengraph-image.tsx`).
- `website/src/lib/site.ts`: the name, description, address and links. An empty download link shows as "Coming soon"; put the link in and it becomes a button.
- `website/src/components/`: the wordmark, the downloads, the cats (`cat.tsx`, `surfers.tsx`, with `eyes.ts` for the looking around and blinking), the app window and the pieces of it (`window.tsx`), and a few lines of plain script (`page-script.tsx`) that put the visitor's own system first and, on a phone, share the link instead.
- `website/src/lib/ai-logos.ts`: the logos of the AIs you can connect, the same drawings the app uses (from Lobe Icons, MIT). They are the companies' trademarks, shown only to say which AI you can bring.

### What moves

- `src/lib/stories.ts`: the five stories: what their tabs say, and about how long each plays.
- `src/lib/film.ts`: plays them. It puts the app's own screens in order, moves a camera over them and brings a pointer to what gets clicked. A story stops the moment somebody picks another one or clicks in the window.
- `scripts/app/window.css`: how the parts of a screen come in, by what the window is doing (`data-play`).
- The surfer bobs on its cloud and its tail sways (`globals.css`); every cat's eyes follow the pointer (`eyes.ts`). The painting itself is still.
- The rest is CSS at the end of `globals.css`; `rise` parts come up as they are reached (`motion.tsx`).

The pause button holds the stories and the surfer. With reduced motion the finished screens are simply there, and without script the first one is, so give anything new a finished resting state.

### The painting and the surfers

The sky and the sea are painted by code, so they can be changed and painted again: `make art` (once: `npm i --no-save playwright-core`; it drives the Chrome you have).

- `website/scripts/art/scenes.js`: what the pictures show, and their colours by day and at dusk. `painter.js` is the brush: it covers plain colours with strokes, broad ones first.
- `website/src/lib/surfers.ts`: the mascot and the crew at the end, as clean SVG. Their heads are the app's own (`cat-art.ts`), untouched; only the bodies are drawn here. Keep them clean: flat colours, one soft shadow, one warm line. No brush strokes on the cats.
- `website/src/components/art.tsx` puts a painting on the page, `surfers.tsx` the cats. The surfer always sits in front of the sun: if the sun moves in `scenes.js`, change the numbers in `globals.css` too.
- Words over the painting need 4.5:1 against the strokes behind them.
- Keep it to the edges: the first screen, behind the three small pieces, and the end. The app stays the thing you look at.
- Don't edit `public/art/`, `src/app/card-sky.jpg` or `src/app/card-surfer.png` by hand.

### The app window

The window on the page is the app itself, not a drawing or a screenshot: `make app-window` starts the real app on its fake engine with a made-up crew, and copies its markup and the part of its styles that markup uses. It sits in a shadow root, so it stays sharp at any size and follows light and dark.

When the app's look changes, refresh it from an up-to-date copy of the Surfers repo:

```sh
(cd <Surfers repo>/app && npm ci && npm run build)
npm i --no-save playwright-core      # once; it drives the Chrome you have
make app-window MAC=<Surfers repo>
make cats MAC=<Surfers repo>         # the cats, the logo and the icons
```

- `website/scripts/app/demo.mjs`: the crew, chats, jobs and code it shows; `cinema.html` and `price-watch.html` are the website and the App in it. All made up; keep it that way.
- `website/scripts/app/capture.mjs`: which screens are copied, as frames of a story or as pieces further down the page.
- `website/scripts/app/window.css`: what the page adds, like one pane in a narrow window.
- `website/scripts/app/phone.mjs` and `SiteShotsTests.swift`: the same crew in the iPhone app, for the pictures in `website/public/iphone/` (`chat` before the answer is tapped, `answered` after).
- Don't edit `src/lib/app-window.json`, `src/lib/app-crew.ts`, `src/lib/cat-art.ts`, `src/lib/logo.ts`, `src/app/window.jpg` or `public/app/` by hand.

### Deploying

The canonical link and share cards use `NEXT_PUBLIC_SITE_URL` if set, else Vercel's production address, else `https://heysurfers.com` (the domain the Mac app's install command uses).

## Contributing

`website/src/app/fonts/Fraunces-Headline` is Fraunces (SIL Open Font License) at one setting (`opsz 144, wght 600, SOFT 100, WONK 1`) from Google Fonts: the `.woff2` for the headlines, the `.ttf` to draw the share card.

Please don't commit secrets or `.env` files; they're ignored by `.gitignore`.
