# Sleep Distribution Site Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Build a single-user self-hosted sleep analysis website that imports Garmin, Samsung, manual, and generic file data, blocks duplicate sleep records, and visualizes sleep-stage distribution over time.

**Architecture:** Use a small full-stack Next.js app with server actions or route handlers for imports, Prisma with SQLite for persistence, and a domain layer that normalizes source data before analytics and chart rendering. Keep source-specific parsers isolated from the canonical sleep model so new import adapters can be added without changing analytics code.

**Tech Stack:** Next.js, React, TypeScript, Prisma, SQLite, Zod, Recharts, Vitest, Playwright

---

### Task 1: Scaffold the app and toolchain

**Files:**
- Create: `package.json`
- Create: `tsconfig.json`
- Create: `next.config.ts`
- Create: `app/layout.tsx`
- Create: `app/page.tsx`
- Create: `app/globals.css`
- Create: `vitest.config.ts`
- Create: `playwright.config.ts`
- Create: `tests/smoke/home.test.ts`

**Step 1: Write the failing test**

```ts
import { render, screen } from "@testing-library/react"
import HomePage from "../../app/page"

it("shows the sleep dashboard heading", () => {
  render(<HomePage />)
  expect(screen.getByText("Sleep Distribution")).toBeInTheDocument()
})
```

**Step 2: Run test to verify it fails**

Run: `npm test -- tests/smoke/home.test.ts`
Expected: FAIL because the app and test config do not exist yet.

**Step 3: Write minimal implementation**

Create a minimal Next.js app shell, test config, and homepage heading with a desktop/mobile-safe layout.

**Step 4: Run test to verify it passes**

Run: `npm test -- tests/smoke/home.test.ts`
Expected: PASS

**Step 5: Commit**

```bash
git add package.json tsconfig.json next.config.ts app/layout.tsx app/page.tsx app/globals.css vitest.config.ts playwright.config.ts tests/smoke/home.test.ts
git commit -m "feat: scaffold sleep distribution app"
```

### Task 2: Define the canonical sleep data model

**Files:**
- Create: `prisma/schema.prisma`
- Create: `src/domain/sleep-stages.ts`
- Create: `src/domain/session-types.ts`
- Create: `src/domain/duplicate-fingerprint.ts`
- Test: `tests/domain/duplicate-fingerprint.test.ts`

**Step 1: Write the failing test**

```ts
import { buildDuplicateFingerprint } from "../../src/domain/duplicate-fingerprint"

it("builds the same fingerprint for equivalent normalized sessions", () => {
  const a = buildDuplicateFingerprint({
    source: "manual",
    sleepStart: "2026-03-18T22:00:00Z",
    sleepEnd: "2026-03-19T06:00:00Z",
    stageTotals: { awake: 20, light: 220, deep: 120, rem: 120 },
    sourceSessionId: null,
  })

  const b = buildDuplicateFingerprint({
    source: "manual",
    sleepStart: "2026-03-18T22:00:00Z",
    sleepEnd: "2026-03-19T06:00:00Z",
    stageTotals: { awake: 20, light: 220, deep: 120, rem: 120 },
    sourceSessionId: null,
  })

  expect(a).toBe(b)
})
```

**Step 2: Run test to verify it fails**

Run: `npm test -- tests/domain/duplicate-fingerprint.test.ts`
Expected: FAIL because the domain model files do not exist yet.

**Step 3: Write minimal implementation**

Define the Prisma schema for `SleepSession`, `SleepSegment`, `ImportRecord`, and `AnalysisSummary`. Add the canonical stage enum and a stable duplicate fingerprint helper.

**Step 4: Run test to verify it passes**

Run: `npm test -- tests/domain/duplicate-fingerprint.test.ts`
Expected: PASS

**Step 5: Commit**

```bash
git add prisma/schema.prisma src/domain/sleep-stages.ts src/domain/session-types.ts src/domain/duplicate-fingerprint.ts tests/domain/duplicate-fingerprint.test.ts
git commit -m "feat: add canonical sleep domain model"
```

### Task 3: Add analysis calculations for normalized sessions

**Files:**
- Create: `src/domain/analyze-session.ts`
- Test: `tests/domain/analyze-session.test.ts`

**Step 1: Write the failing test**

```ts
import { analyzeSession } from "../../src/domain/analyze-session"

it("computes stage percentages and total sleep", () => {
  const summary = analyzeSession([
    { stage: "light", minutes: 240 },
    { stage: "deep", minutes: 120 },
    { stage: "rem", minutes: 90 },
    { stage: "awake", minutes: 30 },
  ])

  expect(summary.totalSleepMinutes).toBe(450)
  expect(summary.stagePercentages.deep).toBeCloseTo(26.67, 1)
})
```

**Step 2: Run test to verify it fails**

Run: `npm test -- tests/domain/analyze-session.test.ts`
Expected: FAIL because the analysis module does not exist yet.

**Step 3: Write minimal implementation**

Implement summary calculations for total sleep, stage percentages, awakening count, and longest uninterrupted non-awake block.

**Step 4: Run test to verify it passes**

Run: `npm test -- tests/domain/analyze-session.test.ts`
Expected: PASS

**Step 5: Commit**

```bash
git add src/domain/analyze-session.ts tests/domain/analyze-session.test.ts
git commit -m "feat: add sleep session analysis summaries"
```

### Task 4: Build manual entry with duplicate blocking

**Files:**
- Create: `app/import/page.tsx`
- Create: `src/server/import/manual-import.ts`
- Create: `src/server/repositories/session-repository.ts`
- Test: `tests/server/manual-import.test.ts`
- Test: `tests/e2e/manual-entry.spec.ts`

**Step 1: Write the failing test**

```ts
import { importManualSession } from "../../src/server/import/manual-import"

it("blocks the same manually entered night twice", async () => {
  const payload = {
    sleepStart: "2026-03-18T22:00:00Z",
    sleepEnd: "2026-03-19T06:00:00Z",
    stageTotals: { awake: 20, light: 220, deep: 120, rem: 120 },
  }

  await importManualSession(payload)

  await expect(importManualSession(payload)).rejects.toThrow("already been imported")
})
```

**Step 2: Run test to verify it fails**

Run: `npm test -- tests/server/manual-import.test.ts`
Expected: FAIL because the import service and repository do not exist yet.

**Step 3: Write minimal implementation**

Build the import page and manual-entry server path that validates input, computes a duplicate fingerprint, checks existing sessions, and rejects duplicates.

**Step 4: Run test to verify it passes**

Run: `npm test -- tests/server/manual-import.test.ts`
Expected: PASS

**Step 5: Commit**

```bash
git add app/import/page.tsx src/server/import/manual-import.ts src/server/repositories/session-repository.ts tests/server/manual-import.test.ts tests/e2e/manual-entry.spec.ts
git commit -m "feat: add manual sleep import flow"
```

### Task 5: Add generic CSV and JSON import support

**Files:**
- Create: `src/server/import/generic-parser.ts`
- Create: `src/server/import/import-file.ts`
- Test: `tests/server/generic-parser.test.ts`
- Test: `tests/fixtures/generic-sleep.json`
- Test: `tests/fixtures/generic-sleep.csv`

**Step 1: Write the failing test**

```ts
import { parseGenericSleepFile } from "../../src/server/import/generic-parser"
import fs from "node:fs"

it("parses generic json sleep segments", async () => {
  const contents = fs.readFileSync("tests/fixtures/generic-sleep.json", "utf8")
  const result = await parseGenericSleepFile(contents, "generic-sleep.json")

  expect(result.stageTotals.rem).toBeGreaterThan(0)
})
```

**Step 2: Run test to verify it fails**

Run: `npm test -- tests/server/generic-parser.test.ts`
Expected: FAIL because the parser and fixtures do not exist yet.

**Step 3: Write minimal implementation**

Support a documented generic JSON schema and a CSV schema for stage segments or stage totals, then route successful parses through the shared normalization pipeline.

**Step 4: Run test to verify it passes**

Run: `npm test -- tests/server/generic-parser.test.ts`
Expected: PASS

**Step 5: Commit**

```bash
git add src/server/import/generic-parser.ts src/server/import/import-file.ts tests/server/generic-parser.test.ts tests/fixtures/generic-sleep.json tests/fixtures/generic-sleep.csv
git commit -m "feat: support generic sleep file imports"
```

### Task 6: Add Garmin export parsing and duplicate rejection

**Files:**
- Create: `src/server/import/garmin-parser.ts`
- Test: `tests/server/garmin-parser.test.ts`
- Test: `tests/fixtures/garmin-sleep-export.json`

**Step 1: Write the failing test**

```ts
import fs from "node:fs"
import { parseGarminSleepExport } from "../../src/server/import/garmin-parser"

it("parses a garmin export into canonical stages", async () => {
  const contents = fs.readFileSync("tests/fixtures/garmin-sleep-export.json", "utf8")
  const result = await parseGarminSleepExport(contents)

  expect(result.stageTotals.deep).toBeGreaterThan(0)
  expect(result.source).toBe("garmin")
})
```

**Step 2: Run test to verify it fails**

Run: `npm test -- tests/server/garmin-parser.test.ts`
Expected: FAIL because the parser and fixture do not exist yet.

**Step 3: Write minimal implementation**

Implement Garmin export parsing, stage-label mapping, timestamp validation, and duplicate rejection through the shared import service.

**Step 4: Run test to verify it passes**

Run: `npm test -- tests/server/garmin-parser.test.ts`
Expected: PASS

**Step 5: Commit**

```bash
git add src/server/import/garmin-parser.ts tests/server/garmin-parser.test.ts tests/fixtures/garmin-sleep-export.json
git commit -m "feat: add garmin sleep import support"
```

### Task 7: Add Samsung Health export parsing and duplicate rejection

**Files:**
- Create: `src/server/import/samsung-parser.ts`
- Test: `tests/server/samsung-parser.test.ts`
- Test: `tests/fixtures/samsung-health-sleep.json`

**Step 1: Write the failing test**

```ts
import fs from "node:fs"
import { parseSamsungSleepExport } from "../../src/server/import/samsung-parser"

it("parses a samsung export into canonical stages", async () => {
  const contents = fs.readFileSync("tests/fixtures/samsung-health-sleep.json", "utf8")
  const result = await parseSamsungSleepExport(contents)

  expect(result.stageTotals.light).toBeGreaterThan(0)
  expect(result.source).toBe("samsung")
})
```

**Step 2: Run test to verify it fails**

Run: `npm test -- tests/server/samsung-parser.test.ts`
Expected: FAIL because the parser and fixture do not exist yet.

**Step 3: Write minimal implementation**

Implement Samsung Health export parsing, stage-label mapping, timestamp validation, and duplicate rejection through the shared import service.

**Step 4: Run test to verify it passes**

Run: `npm test -- tests/server/samsung-parser.test.ts`
Expected: PASS

**Step 5: Commit**

```bash
git add src/server/import/samsung-parser.ts tests/server/samsung-parser.test.ts tests/fixtures/samsung-health-sleep.json
git commit -m "feat: add samsung sleep import support"
```

### Task 8: Build the dashboard and night detail charts

**Files:**
- Create: `app/nights/[id]/page.tsx`
- Create: `src/components/nightly-hypnogram.tsx`
- Create: `src/components/stage-distribution-chart.tsx`
- Create: `src/components/summary-cards.tsx`
- Test: `tests/components/stage-distribution-chart.test.tsx`

**Step 1: Write the failing test**

```tsx
import { render, screen } from "@testing-library/react"
import { StageDistributionChart } from "../../src/components/stage-distribution-chart"

it("shows each canonical sleep stage in the legend", () => {
  render(<StageDistributionChart data={{ awake: 20, light: 220, deep: 120, rem: 120 }} />)

  expect(screen.getByText("REM")).toBeInTheDocument()
  expect(screen.getByText("Deep")).toBeInTheDocument()
})
```

**Step 2: Run test to verify it fails**

Run: `npm test -- tests/components/stage-distribution-chart.test.tsx`
Expected: FAIL because the chart components do not exist yet.

**Step 3: Write minimal implementation**

Implement the dashboard summary cards, nightly chart components, and the single-night detail page using the normalized analysis model.

**Step 4: Run test to verify it passes**

Run: `npm test -- tests/components/stage-distribution-chart.test.tsx`
Expected: PASS

**Step 5: Commit**

```bash
git add app/nights/[id]/page.tsx src/components/nightly-hypnogram.tsx src/components/stage-distribution-chart.tsx src/components/summary-cards.tsx tests/components/stage-distribution-chart.test.tsx
git commit -m "feat: add sleep stage dashboards"
```

### Task 9: Build multi-night trends and import UX polish

**Files:**
- Create: `app/trends/page.tsx`
- Create: `src/components/trend-chart.tsx`
- Create: `src/components/import-status.tsx`
- Test: `tests/components/trend-chart.test.tsx`
- Test: `tests/e2e/import-duplicate.spec.ts`

**Step 1: Write the failing test**

```tsx
import { render, screen } from "@testing-library/react"
import { TrendChart } from "../../src/components/trend-chart"

it("renders a trend title and date labels", () => {
  render(
    <TrendChart
      title="REM Trend"
      points={[{ date: "2026-03-18", value: 90 }]}
    />
  )

  expect(screen.getByText("REM Trend")).toBeInTheDocument()
  expect(screen.getByText("2026-03-18")).toBeInTheDocument()
})
```

**Step 2: Run test to verify it fails**

Run: `npm test -- tests/components/trend-chart.test.tsx`
Expected: FAIL because the trends view components do not exist yet.

**Step 3: Write minimal implementation**

Add the multi-night trends page, import status messaging, and an end-to-end duplicate rejection flow that confirms blocked duplicates never affect trend data.

**Step 4: Run test to verify it passes**

Run: `npm test -- tests/components/trend-chart.test.tsx && npx playwright test tests/e2e/import-duplicate.spec.ts`
Expected: PASS

**Step 5: Commit**

```bash
git add app/trends/page.tsx src/components/trend-chart.tsx src/components/import-status.tsx tests/components/trend-chart.test.tsx tests/e2e/import-duplicate.spec.ts
git commit -m "feat: add sleep trend analysis views"
```

### Task 10: Finish deployment docs and final verification

**Files:**
- Create: `README.md`
- Create: `docs/deployment.md`
- Modify: `package.json`

**Step 1: Write the failing test**

```ts
import fs from "node:fs"

it("documents how to start the app locally", () => {
  const readme = fs.readFileSync("README.md", "utf8")
  expect(readme).toContain("npm install")
  expect(readme).toContain("npm run dev")
})
```

**Step 2: Run test to verify it fails**

Run: `npm test -- tests/smoke/readme.test.ts`
Expected: FAIL because the documentation file and test do not exist yet.

**Step 3: Write minimal implementation**

Document local setup, import format expectations, self-hosting notes, and add final scripts for test, lint, and build verification.

**Step 4: Run test to verify it passes**

Run: `npm test -- tests/smoke/readme.test.ts && npm run build`
Expected: PASS

**Step 5: Commit**

```bash
git add README.md docs/deployment.md package.json tests/smoke/readme.test.ts
git commit -m "docs: add setup and deployment guide"
```

## Final Verification Checklist

- Run: `npm test`
- Run: `npx playwright test`
- Run: `npm run build`
- Manually verify manual entry duplicate blocking
- Manually verify Garmin import duplicate blocking
- Manually verify Samsung import duplicate blocking
- Manually verify trend charts exclude blocked duplicates

Plan complete and saved to `docs/plans/2026-03-19-sleep-distribution-site.md`. Two execution options:

**1. Subagent-Driven (this session)** - I dispatch fresh subagent per task, review between tasks, fast iteration

**2. Parallel Session (separate)** - Open new session with executing-plans, batch execution with checkpoints

Which approach?
