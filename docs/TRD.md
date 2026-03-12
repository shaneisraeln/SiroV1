# TECHNICAL REQUIREMENTS DOCUMENT (TRD)
## 1. System Architecture

SIRO follows a multi-layer architecture.

Main components:

1. Mobile Application
2. Web Dashboard
3. Backend API
4. Cloud Database

Architecture flow:

```text
Mobile App
    │
Local SQLite Storage
    │
Sync Engine
    │
Backend API
    │
PostgreSQL Database
    │
Web Dashboard
```

---

## 2. Technology Stack

### Mobile Application

Framework:

- React Native CLI

Libraries:

- Redux Toolkit
- SQLite
- Axios
- React Navigation

Purpose:

Provide offline-first time tracking functionality.

---

### Web Dashboard

Framework:

- Next.js

Libraries:

- Tailwind CSS
- React Query
- Recharts or Chart.js

Purpose:

Reporting, HR management, and analytics.

---

### Backend

Runtime:

- Node.js

Framework:

- NestJS or Express

Responsibilities:

- API services
- authentication
- synchronization logic
- report generation

---

### Database

Primary database:

- PostgreSQL

Stores:

- users
- projects
- tasks
- time logs
- payroll records

---

### Offline Storage

Mobile application uses SQLite.

Stores:

- active timers
- tasks
- unsynced entries

---

## 3. Database Schema

### Users

```text
id
name
email
role
company_id
hourly_rate
created_at
```

---

### Projects

```text
id
company_id
name
description
status
created_at
```

---

### Tasks

```text
id
project_id
assigned_to
title
description
priority
deadline
status
created_at
```

---

### Time Logs

```text
id
user_id
task_id
project_id
start_time
end_time
duration
description
offline_flag
synced
created_at
```

---

### Messages

```text
id
team_id
sender_id
message
created_at
```

---

## 4. Timer Implementation

Timer operations are handled on the client side.

Start Timer:

```text
start_time = current timestamp
```

Running Timer:

```text
elapsed_time = current_time - start_time
```

Stop Timer:

```text
duration = end_time - start_time
```

Entries are stored locally and later synchronized with the server.

---

## 5. Offline Synchronization

Local records contain a sync status flag.

Example:

```text
synced = false
```

Synchronization logic:

```text
if internet available
  fetch unsynced records
  send to backend
  mark synced = true
```

Conflict resolution:

Server data takes precedence over conflicting local records.

---

## 6. API Structure

Authentication APIs:

```text
POST /auth/login
POST /auth/register
```

Project APIs:

```text
GET /projects
POST /projects
```

Task APIs:

```text
GET /tasks
POST /tasks
PUT /tasks/{id}
```

Timer APIs:

```text
POST /timer/start
POST /timer/stop
POST /timer/manual
```

Reports APIs:

```text
GET /reports/daily
GET /reports/weekly
GET /reports/projects
```

---

## 7. Security

Authentication uses:

- JSON Web Tokens (JWT)
- role-based access control

Permissions restrict access based on user roles.

---

## 8. Performance Considerations

Timer functionality must operate efficiently to minimize battery consumption.

The mobile application must support:

- background timer execution
- offline operation
- efficient database queries

Report generation must support aggregation queries for analytics.

---

## 9. Deployment Architecture

Cloud infrastructure components include:

```text
AWS EC2 → Backend
AWS RDS → PostgreSQL
AWS S3 → File Storage
Docker → Containerization
```

---

## 10. Hackathon MVP Scope

For the hackathon demonstration, the MVP includes:

- start and stop timer
- manual time entries
- daily timesheet
- weekly time report chart
- project summary report
- offline time tracking

These features demonstrate the core value of SIRO.

