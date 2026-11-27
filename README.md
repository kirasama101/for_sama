# For Sama — 22nd Birthday Website

An independent, atmospheric midnight-sky birthday website for Sama's 22nd birthday, built on the personal memories and messages from her 21st birthday website.

## Sections

- **Hero (`#hero`)**: `"Sama"`, `"Happy 22nd Birthday, my love"`, and `"Six years of laughter, chaos, and love — and I'd still choose you every single day."`
- **Timeline (`#timeline`)**: Preserved `2021`–`2025` milestones plus `2026` continuation along a celestial constellation spine.
- **Letter (`#letter`)**: Personal letter preserved in an atmospheric midnight glass card.
- **Closing (`#closing`)**: `22` centerpiece, closing wishes, and `"Replay from the top"`.

## Development & Verification

```bash
npm install
npm run dev
npm run typecheck
npm run lint
npm run build
```

## Independent Vercel Deployment

Deploy this repository as its own independent Vercel project (separate from `Sama-21`):

```bash
npx vercel
npx vercel --prod
```

SPA rewrites in [`vercel.json`](vercel.json) route paths cleanly to `index.html`.
