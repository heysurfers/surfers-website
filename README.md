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
- `website/src/components/`: one file per part of the page. The drawn app demos are client components that step through their animation while on screen.
- `website/src/lib/site.ts`: the site name, description and download links. Leave a download link empty and its buttons scroll to the bottom of the page.
- `website/public/avatars/`: the bot avatars.

### Deploying

Set `NEXT_PUBLIC_SITE_URL` to the public address (for example `https://example.com`) so share cards use absolute links. On Vercel the production URL is picked up automatically.

## Contributing

Please don't commit secrets or `.env` files; they're ignored by `.gitignore`.
