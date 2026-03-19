# AGENTS.md

## Project Snapshot

- Repository root: `/home/eldadk/projects/sleep-calculator`
- Current state: the repo currently contains planning docs only; the app scaffold described below has not been generated yet.
- Source of truth today:
  - `docs/plans/2026-03-19-sleep-distribution-site-design.md`
  - `docs/plans/2026-03-19-sleep-distribution-site.md`
- Intended stack from those docs: Next.js, React, TypeScript, Prisma, SQLite, Zod, Recharts, Vitest, Playwright.

## Agent Priorities

- Read the design and implementation plan before making structural changes.
- Prefer small, reviewable edits that align with the existing plan instead of inventing parallel architecture.
- Keep source-specific parsing isolated from canonical domain logic.
- Preserve the single-user, self-hosted scope unless a human explicitly broadens it.
- Do not add live sync, multi-user support, duplicate overrides, or unrelated refactors.

## Repository Rules Audit

- Existing `AGENTS.md`: none was present at repo root when this file was written.
- Cursor rules: none found in `.cursor/rules/`.
- `.cursorrules`: not present.
- Copilot instructions: `.github/copilot-instructions.md` not present.
- If any of the above files are added later, treat them as higher-priority repo instructions and update this file to reflect them.

## Expected Directory Layout

- App routes should live in `app/`.
- Shared UI components should live in `src/components/`.
- Domain logic should live in `src/domain/`.
- Server-side import and persistence code should live in `src/server/`.
- Prisma schema should live in `prisma/schema.prisma`.
- Unit and integration tests should live in `tests/`.
- Test fixtures should live in `tests/fixtures/`.

## Build, Lint, And Test Commands

The repository does not yet contain `package.json`, so the commands below are inferred from the plan and should be used once the scaffold exists.

### Install And Run

- Install dependencies: `npm install`
- Start local dev server: `npm run dev`
- Build production bundle: `npm run build`
- Start production server after build: `npm run start`

### Lint And Typecheck

- Lint all files: `npm run lint`
- Typecheck only: `npm run typecheck`
- If the scaffold combines them, use `npm run check` as the all-in-one verification command.

### Unit And Integration Tests

- Run the full unit/integration suite: `npm test`
- Run in watch mode if configured: `npm test -- --watch`
- Run a single Vitest file: `npm test -- tests/domain/analyze-session.test.ts`
- Run a single named test: `npm test -- tests/domain/analyze-session.test.ts -t "computes stage percentages and total sleep"`

### End-To-End Tests

- Run all Playwright tests: `npx playwright test`
- Run one Playwright file: `npx playwright test tests/e2e/manual-entry.spec.ts`
- Run one Playwright test by title: `npx playwright test tests/e2e/manual-entry.spec.ts --grep "blocks the same manually entered night twice"`

### Prisma And Database

- Generate Prisma client: `npx prisma generate`
- Create/apply local migration during development: `npx prisma migrate dev`
- If only schema sync is needed in a throwaway DB: `npx prisma db push`

### Recommended Verification Order

- For small domain changes: run the relevant single test file first, then `npm test`.
- For UI changes: run the relevant component test file, then `npm test`, then `npm run build`.
- For import flow changes: run the relevant parser/service tests, then `npm test`, then the targeted Playwright spec.
- Before handing work off: run `npm test`, `npx playwright test`, and `npm run build`.

## Single-Test Guidance

- Prefer the smallest command that proves the change.
- For domain logic, target one Vitest file before the full suite.
- For import bugs, run the exact parser or service spec first.
- For UI regressions, run the exact component test file first.
- For browser workflow fixes, run one Playwright spec before the whole e2e suite.

## Architecture Conventions

- Keep parsing, normalization, analytics, and rendering in separate layers.
- Source adapters should convert raw Garmin/Samsung/generic/manual data into one canonical sleep model.
- Shared analysis logic must depend on normalized data only, never on source-specific payload shapes.
- UI components should consume prepared view data rather than embedding parsing or persistence logic.
- Duplicate detection should be implemented centrally, not re-created independently per import path.

## Imports

- Use ES module syntax throughout the TypeScript codebase.
- Keep imports grouped logically: framework/library imports, then internal absolute/relative imports, then type-only imports if the project uses them.
- Prefer explicit named imports over namespace imports unless a library genuinely requires a namespace.
- Use `node:` imports for Node built-ins, e.g. `import fs from "node:fs"`.
- Avoid deep cross-layer imports that bypass intended boundaries.

## Formatting

- Follow the repository formatter/linter once configured; do not fight automated formatting.
- Prefer double quotes if the scaffold follows the examples in the plan.
- Use trailing commas where the formatter inserts them.
- Keep functions and components small enough to read without scrolling excessively.
- Avoid decorative comments and banner blocks.

## TypeScript And Types

- Use TypeScript everywhere; do not introduce plain `.js` files for new app code without a strong reason.
- Prefer explicit domain types for sleep sessions, segments, summaries, and import payloads.
- Model canonical sleep stages as a narrow enum or union, not free-form strings.
- Prefer `unknown` over `any` at trust boundaries, then validate.
- Use Zod or equivalent schema validation for uploaded data, route inputs, and manual entry payloads.
- Keep Prisma models and TypeScript domain types aligned, but do not leak Prisma-specific shapes everywhere.

## Naming

- Use `PascalCase` for React components and TypeScript types.
- Use `camelCase` for variables, functions, helpers, and object fields.
- Use `UPPER_SNAKE_CASE` only for true constants.
- Use descriptive file names such as `duplicate-fingerprint.ts`, `manual-import.ts`, and `stage-distribution-chart.tsx`.
- Name tests after behavior, not implementation details.

## React And Next.js

- Prefer App Router conventions if following the current plan.
- Keep server-only code out of client components.
- Keep page files thin; move reusable logic into `src/` modules.
- Build responsive layouts that work on mobile and desktop from the start.
- Do not bury important import actions or sleep summaries behind unnecessary navigation.

## Error Handling

- Fail loudly and clearly for unsupported formats, invalid timestamps, unknown stage labels, and duplicates.
- Return actionable user-facing errors; do not silently discard bad values.
- Record parser warnings when input is partially usable.
- Validate before persisting.
- Keep normalization decisions explicit and test-covered.

## Testing Expectations

- Add or update tests with every behavior change.
- Cover parser behavior with fixture-driven tests.
- Cover domain calculations with deterministic unit tests.
- Cover duplicate blocking in both service-level and end-to-end tests.
- Prefer focused fixtures that make stage totals and timestamps easy to inspect.
- When fixing a bug, write or update a test that fails before the fix.

## Data And Persistence

- SQLite is the default local database unless humans decide otherwise.
- Treat import fingerprints and source session identifiers as important deduplication inputs.
- Preserve raw import metadata where useful for debugging, but normalize into canonical storage for analytics.
- Design schema changes so a later move to Postgres remains straightforward.

## Documentation Expectations

- Update `README.md` and deployment docs when setup, commands, or import formats change.
- Keep example commands copy-pasteable.
- If implemented behavior diverges from the current design or plan, update the docs in the same change.

## Change Safety

- Because the repo is still at the planning stage, verify whether scaffold files exist before editing references from the plan.
- Do not assume scripts already exist; inspect `package.json` first once it is added.
- If you create new conventions, keep them consistent with the documented stack and architecture above.
