# Sleep Distribution Site

Single-user self-hosted app for importing and visualizing sleep stage distributions.

## Stack

- Next.js + TypeScript
- Prisma + SQLite (schema included)
- Zod validation at import trust boundaries
- Recharts visualizations
- Vitest + Playwright testing

## Local Development

1. Install dependencies (Bun or npm):

```bash
bun install
npm install
```

2. Start the dev server (Bun or npm):

```bash
bun run dev
npm run dev
```

3. Open `http://127.0.0.1:3000`.

## Commands

- `bun run test` / `npm test` - unit/component/server tests
- `bunx playwright test` / `npx playwright test` - end-to-end browser tests
- `bun run build` / `npm run build` - production build verification
- `bun run typecheck` / `npm run typecheck` - TypeScript checks

Playwright e2e uses `SLEEP_REPOSITORY_DRIVER=in-memory` in `playwright.config.ts` so browser tests do not depend on a local SQLite file during app startup.

## Import Formats

### Manual

Provide sleep window and stage totals in minutes (`awake`, `light`, `deep`, `rem`).

### Generic JSON

```json
{
  "sleepStart": "2026-03-18T22:00:00Z",
  "sleepEnd": "2026-03-19T06:00:00Z",
  "segments": [
    { "stage": "light", "start": "2026-03-18T22:00:00Z", "end": "2026-03-19T01:00:00Z" }
  ]
}
```

### Generic CSV

Segment format:

```csv
stage,start,end
light,2026-03-18T22:00:00Z,2026-03-19T01:00:00Z
```

### Garmin / Samsung

Parser fixtures live in `tests/fixtures/garmin-sleep-export.json` and `tests/fixtures/samsung-health-sleep.json`.

## Duplicate Handling

All import flows use one duplicate fingerprint function on normalized sessions. Duplicates are rejected and never stored, so trend calculations only use accepted sessions.

## Self-Hosting

See `docs/deployment.md` for container and reverse proxy notes.
