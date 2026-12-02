# ZAV Checkpoint

## Requirements

- Node.js 24 LTS (recommended) and npm
- Docker
- Bash

## Setup

1. Copy `.env.example` to `.env` and configure the required values.
2. Start Docker.
3. Run the following commands from the project root:

```bash
npm install
bash scripts/reset-dev-db.sh
npm run dev
```

Open http://localhost:3000/dashboard.

## BGG worker

The BGG worker handles background tasks related to fetching
and synchronizing board game data from BoardGameGeek.

Run it in a separate terminal alongside the application:

```bash
npm run worker:bgg
```

## Reset development database

Stop the app and worker before running:

```bash
bash scripts/reset-dev-db.sh
```

**Warning:** Deletes local PostgreSQL data and initializes
the database with migrations and seed data. Development only.
Keep the default Docker Compose project name (`zav-checkpoint`).