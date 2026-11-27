# For Sama — 22nd Birthday Experience

An independent, atmospheric midnight-sky website combining the **"One year later..."** gateway (`/`) and the redesigned **22nd Birthday** experience (`/22`), built on the personal memories and messages from Sama's 21st birthday website.

## Structure

- **`/` — The Gateway**:
  1. **Stage I · III — Introduction**: `"One year later... And somehow, you're 22 now."`
  2. **Stage II · III — The Note**: Timed prose reveal (`"Last year, I made you something for 21..."`).
  3. **Stage III · III — The Transition**: `"Take me to my birthday surprise →"` linking smoothly to the configured destination.
- **`/22` — Sama's 22nd Birthday**:
  - **Hero**: `"Sama"`, `"Happy 22nd Birthday, my love"`, and `"Six years of laughter, chaos, and love — and I'd still choose you every single day."`
  - **Timeline (`#timeline`)**: Preserved 2021–2025 milestones plus 2026 continuation along a celestial constellation spine.
  - **Letter (`#letter`)**: Personal letter preserved verbatim in an atmospheric midnight glass card.
  - **Closing (`#closing`)**: `22` centerpiece, closing wishes, `"Replay from the top"`, and `"← Back to the gateway"`.

## Destination Configuration

Keep or override the gateway destination in one central place:
- `DEFAULT_DESTINATION_URL` in [`src/config/destination.ts`](src/config/destination.ts) (defaults to `'/22'`), or
- `VITE_BIRTHDAY_DESTINATION_URL` in your environment variables / `.env` (see [`.env.example`](.env.example)).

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

SPA rewrites in [`vercel.json`](vercel.json) route `/22` and `/` cleanly to `index.html`.
