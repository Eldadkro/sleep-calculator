# AGENTS.md

## Project Snapshot

- Repository root: `/home/eldadk/projects/sleep-calculator`
- Current state: the app scaffold is in place and the repository now contains a working Next.js + TypeScript codebase, Prisma schema, import pipeline, charts, and automated tests.
- Milestone status: Task 1 from `docs/plans/2026-03-19-sleep-distribution-site.md` is complete with full testing.
- Source of truth today:
  - `docs/plans/2026-03-19-sleep-distribution-site-design.md`
  - `docs/plans/2026-03-19-sleep-distribution-site.md`
- Runtime and setup docs:
  - `README.md`
  - `docs/deployment.md`
- Intended stack from those docs: Next.js, React, TypeScript, Prisma, SQLite, Zod, Recharts, Vitest, Playwright.

## Agent Priorities

- Read the design and implementation plan before making structural changes.
- Prefer small, reviewable edits that align with the existing plan instead of inventing parallel architecture.
- Keep source-specific parsing isolated from canonical domain logic.
- Preserve the single-user, self-hosted scope unless a human explicitly broadens it.
- Do not add live sync, multi-user support, duplicate overrides, or unrelated refactors.

## Repository Rules Audit

- Existing `AGENTS.md`: present at repo root.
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

The repository is scaffolded and includes `package.json`; commands below reflect the current scripts and preferred Bun workflow.

### Command Timeout Policy

- If any command runs longer than 2 minutes without finishing, abort it.
- Treat aborted long-running commands as failed verification steps.
- Report the timeout clearly and include what command timed out.

### Timeout Enforcement

- Use command-level hard timeouts for long-running verification commands, for example:
  - `timeout 120s bun test`
  - `timeout 120s bun run build`
  - `timeout 120s bunx playwright test`
- Treat exit code `124` from `timeout` as a failed timeout condition.
- Configure Vitest to prevent per-test hangs:
  - Set `testTimeout`, `hookTimeout`, and `teardownTimeout` in `vitest.config.ts`.
- Configure Playwright to prevent e2e hangs:
  - Set `timeout`, `expect.timeout`, `actionTimeout`, and `navigationTimeout` in `playwright.config.ts`.
  - Keep `webServer.timeout` set for startup hangs.
- In CI, also set job/step timeouts as a final safety net.

### Install And Run

- Install dependencies: `bun install`
- Start local dev server: `bun run dev`
- Build production bundle: `bun run build`
- Start production server after build: `bun run start`

### Lint And Typecheck

- Lint all files: `bun run lint`
- Typecheck only: `bun run typecheck`
- If the scaffold combines them, use `bun run check` as the all-in-one verification command.

### Unit And Integration Tests

- Run the full unit/integration suite: `bun test`
- Run in watch mode if configured: `bun test --watch`
- Run a single Vitest file: `bun test tests/domain/analyze-session.test.ts`
- Run a single named test: `bun test tests/domain/analyze-session.test.ts -t "computes stage percentages and total sleep"`

### End-To-End Tests

- Run all Playwright tests: `bunx playwright test`
- Run one Playwright file: `bunx playwright test tests/e2e/manual-entry.spec.ts`
- Run one Playwright test by title: `bunx playwright test tests/e2e/manual-entry.spec.ts --grep "blocks the same manually entered night twice"`

### Prisma And Database

- Generate Prisma client: `bunx prisma generate`
- Create/apply local migration during development: `bunx prisma migrate dev`
- If only schema sync is needed in a throwaway DB: `bunx prisma db push`

### Recommended Verification Order

- For small domain changes: run the relevant single test file first, then `bun test`.
- For UI changes: run the relevant component test file, then `bun test`, then `bun run build`.
- For import flow changes: run the relevant parser/service tests, then `bun test`, then the targeted Playwright spec.
- Before handing work off: run `bun test`, `bunx playwright test`, and `bun run build`.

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

- The repo is no longer planning-only; inspect the existing implementation and tests before changing architecture or project conventions.
- Verify scripts directly in `package.json` before adding new workflow instructions.
- If you create new conventions, keep them consistent with the documented stack and architecture above.
