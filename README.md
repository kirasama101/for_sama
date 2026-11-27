# For Sama — One Year Later

An independent, atmospheric landing gateway connecting a 21st birthday memory to a new 22nd birthday chapter.

## Experience Stages

1. **Stage 1 — The Introduction**: Midnight sky greeting with `"One year later..."`, `"And somehow, you're 22 now."`, `"Some things are worth celebrating more than once."`, and the `"There's something waiting for you."` trigger.
2. **Stage 2 — The Letter**: Smoothly animated personal letter reveal.
3. **Stage 3 — The Destination**: Configurable final navigation link (`"Take me to my birthday surprise →"`).

## Configuration

Update the 22nd birthday destination URL in either:
- Environment variable `VITE_BIRTHDAY_DESTINATION_URL` (see [`.env.example`](.env.example)), or
- `DEFAULT_DESTINATION_URL` in [`src/config/destination.ts`](src/config/destination.ts).

Optionally configure `VITE_GATEWAY_SITE_URL` / `DEFAULT_GATEWAY_SITE_URL` when attaching a custom domain on Vercel.

## Development

```bash
npm install
npm run dev
```

## Build & Verify

```bash
npm run typecheck
npm run lint
npm run build
```

## Independent Vercel Deployment

Deploy this repository as its own Vercel project (separate from the original 21st birthday repository):

```bash
npx vercel
npx vercel --prod
```

Set `VITE_BIRTHDAY_DESTINATION_URL` in **Project Settings → Environment Variables** whenever your 22nd birthday site URL is finalized, and optionally connect a custom domain in **Project Settings → Domains**.
