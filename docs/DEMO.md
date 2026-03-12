# SIRO demo script (hackathon)

## Prereqs

- PostgreSQL running (Docker via `infra/docker-compose.yml` or local install)
- Node.js + npm installed

## 1) Start services

```bash
npm install
npm run db:migrate
npm run db:seed
npm run dev:api
```

In a second terminal:

```bash
npm run dev:web
```

## 2) Web dashboard demo

- Open the web app (Next.js dev server URL)
- Login with:
  - **Admin**: `admin@siro.local` / `admin123`
- Go to **Reports**:
  - Daily timesheet table
  - Weekly hours-per-project bar chart
  - Project summary totals
- Go to **Team Chat** and send a message in `#general`
- Go to **Finance**:
  - Create a payout for the worker
  - Approve the payout
- Go to **Admin**:
  - Create a test notification
  - (Optional) connect a Slack Incoming Webhook and send a test message

## 3) Mobile offline-first demo (Android emulator)

- Start the API on your machine (`localhost:3001`) and run the Android emulator
- Mobile is configured to call `http://10.0.2.2:3001/api`
- Login as:
  - **Worker**: `worker@siro.local` / `worker123`
- Tap **Sync** to pull demo projects/tasks
- Start a timer, stop it, and verify it appears in **Timesheet**
- Turn off network, add a manual entry, then turn network back on and tap **Sync**

---

If anything doesn’t sync, the key endpoints are:

- `POST /api/sync/push`
- `GET /api/sync/pull`
- `GET /api/reports/daily`
- `GET /api/reports/weekly`
- `GET /api/reports/projects`

