# Deployment Guide

## Overview

This app is designed for single-user self-hosting in a private environment.

## Environment

- `NODE_ENV=production`
- `DATABASE_URL=file:./prisma/dev.db`
- `SLEEP_REPOSITORY_DRIVER=prisma` (default runtime persistence)

## Production Build

```bash
bun install --frozen-lockfile
bun run test
bun run build

# npm equivalents
npm ci
npm test
npm run build
```

## Run

```bash
bun run start

# npm equivalent
npm run start
```

## Reverse Proxy

Put the app behind Caddy, Nginx, or Traefik for TLS and optional auth. Application-level auth is intentionally out of scope for v1.

## Persistence Notes

Prisma schema is SQLite-first and portable enough for later migration to Postgres if needed.
