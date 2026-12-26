This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy (Cloudflare Workers)

The site runs on Cloudflare Workers via [vinext](https://github.com/cloudflare/vinext). `next dev` / `next build` still work.

- `pnpm dev:vinext` / `pnpm build:vinext` / `pnpm start:vinext`: develop, build, and run the built Worker locally.
- `pnpm deploy:vinext`: deploy to production (the `replier` account, which owns the `chiendavid.com` zone; serves `chiendavid.com` and `www`).
- `pnpm deploy:vinext --env david`: deploy the same Worker to the `david` account (`chiendavid-com.chiendavid.workers.dev`).
- Log in first with `npx cf auth login`.
- `GITHUB_TOKEN` is a Worker secret: `npx cf workers secrets update GITHUB_TOKEN --worker chiendavid-com --type secret_text --text <token>` (add `--mode david` for the david account).

Trips in `public/travel/` are collected at build time by `scripts/generate-trips.mjs` (the Worker has no filesystem); every dev/build script runs it first.
