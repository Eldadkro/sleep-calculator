# Sleep Distribution Site Design

## Goal

Build a small self-hosted website that imports sleep data in hours and timestamped stages, stores each night locally, and visualizes and analyzes the distribution of sleep stages across individual nights and longer trends.

## Product Scope

Version 1 is a single-user app with no built-in login flow. The site is meant to run on a private server or home lab and can be protected externally by a reverse proxy if needed.

Supported input methods:
- Manual entry
- Generic CSV or JSON upload
- Garmin export-file import
- Samsung Health export-file import

Version 1 explicitly excludes live account sync, multi-user support, duplicate overrides, and automatic record merging.

## Core Experience

The user opens a dashboard that shows recent nights, average sleep duration, and average stage balance. They can add a new night by entering data manually or uploading an export file.

Each imported or entered sleep session is normalized into a common set of stages:
- awake
- light
- deep
- REM

After import, the app stores the session, computes analysis metrics, and shows:
- A nightly stage timeline or hypnogram when segment timestamps are available
- A stage distribution chart for the selected night
- Trend charts across multiple nights
- Summary metrics such as total sleep, percentages by stage, awakening count, and longest uninterrupted sleep block

## Architecture

### Frontend

A responsive web UI with four main views:
- Dashboard
- Import page
- Night detail page
- Trends page

The frontend should support desktop and mobile layouts and prioritize quick access to import actions and recent sleep summaries.

### Backend

A small server-side API handles:
- Upload intake
- Source detection
- Parser execution
- Stage normalization
- Duplicate detection
- Analysis calculation
- Persistence

The backend should expose a clear internal boundary between raw import parsing and normalized sleep analysis so new sources can be added later without changing chart logic.

### Storage

SQLite is the default storage engine for simple self-hosting. The schema should be structured cleanly enough to move to Postgres later if required.

## Data Model

### SleepSession

Represents one night of sleep.

Fields should include:
- source
- source session id when available
- sleep start timestamp
- sleep end timestamp
- timezone
- notes
- import fingerprint

### SleepSegment

Represents a normalized time block for a sleep stage.

Fields should include:
- session id
- stage
- start timestamp
- end timestamp
- source label

### ImportRecord

Tracks ingestion metadata.

Fields should include:
- source type
- uploaded filename
- import status
- parser warnings
- raw metadata snapshot

### AnalysisSummary

Stores cached computed values such as:
- total sleep duration
- time in each stage
- stage percentages
- awakening count
- longest uninterrupted sleep block

## Import Strategy

All inputs move through the same pipeline:
1. Accept manual input or file upload
2. Detect source and format
3. Parse raw records
4. Normalize stages into the canonical stage model
5. Validate timestamps and durations
6. Generate a duplicate fingerprint
7. Store the session and segments
8. Compute derived analytics

Source adapters in version 1:
- Manual entry adapter
- Generic CSV or JSON adapter
- Garmin export adapter
- Samsung Health export adapter

If a source only provides aggregate durations and not full timestamps, the app should still import the session and compute distribution metrics, while limiting detailed timeline views.

## Duplicate Handling

Duplicate records are blocked in version 1.

The app should detect duplicates using a stable fingerprint derived from normalized fields such as:
- sleep window
- normalized stage durations
- source type
- source session id when present

Duplicate checks apply to all input methods, including manual entry. When a duplicate is detected, the app shows a clear error message and does not store or analyze the second record.

## Error Handling

The app should handle these cases explicitly:
- Unsupported file format
- Missing required timestamps or durations
- Unknown source stage labels
- Partially usable files with missing detail
- Duplicate sleep sessions

Errors should be actionable and visible to the user. The system should never silently discard unknown values or silently remap stages without recording the mapping decision.

## Analysis And Visualization

Version 1 should compute and display:
- Total sleep time
- Total sleep window
- Stage durations
- Stage percentages
- Awakening count
- Longest uninterrupted sleep block
- Multi-night trends by date range

Primary visualizations:
- Nightly hypnogram or stage timeline
- Stage distribution chart per night
- Trend lines or stacked bars across nights

## Testing Strategy

The app should be tested at three levels:

### Parser Tests
- Garmin fixture parsing
- Samsung fixture parsing
- Generic CSV or JSON parsing
- Stage normalization

### Domain Tests
- Metric calculations
- Duplicate blocking
- Trend aggregation

### End-To-End Tests
- Manual entry flow
- File upload flow
- Duplicate import rejection
- Night detail rendering

## Deployment

The site should be self-hostable with a simple single-container deployment. A default local setup should work with SQLite on disk and uploaded sample files stored in a local data directory.

## Recommended Stack

- Next.js with TypeScript
- SQLite with Prisma
- Zod for validation
- Recharts for charts
- Vitest for unit and integration tests
- Playwright for end-to-end tests

## Out Of Scope For Version 1

- Live Garmin or Samsung account sync
- Multi-user accounts
- Apple Health import
- Duplicate overrides or merging
- Advanced sleep scoring beyond core stage analysis
