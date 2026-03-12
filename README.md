# SIRO

Offline-first project time tracking platform.

## Docs

- `docs/PRD.md` — Product Requirements Document
- `docs/TRD.md` — Technical Requirements Document

## Monorepo

- `apps/api` — NestJS API + Prisma + Postgres
- `apps/web` — Next.js web dashboard
- `apps/mobile` — React Native CLI app (offline-first SQLite)

## Local development (backend + web)

Start Postgres:

```bash
docker compose -f infra/docker-compose.yml up -d
```

If you don’t have Docker, install PostgreSQL locally and update `apps/api/.env` with your connection string.

Run DB migrations + seed:

```bash
npm install
npm run db:migrate
npm run db:seed
```

Run API and Web:

```bash
npm run dev:api
npm run dev:web
```

Notes:

- The API runs on `http://localhost:3001/api` (see `apps/api/.env`).
- The web app reads `NEXT_PUBLIC_API_BASE_URL` from `apps/web/.env.local`.

