# Analytical — Spend & Rewards Dashboard

A full-stack implementation of the Analytical

## Stack

- Frontend: Next.js + React + TypeScript + Recharts
- Backend: FastAPI + SQLAlchemy
- Database: PostgreSQL 17

## Project structure

```text
analytical-dashboard/
├── frontend/
│   ├── app/
│   ├── components/
│   └── lib/
├── backend/
│   ├── app/
│   ├── scripts/
│   └── data/transactions.json
├── docker-compose.yml
├── ASSUMPTIONS.md
├── DECISIONS.md
└── AI-USAGE.md
```

## Run locally

### 1. Start PostgreSQL

```bash
docker compose up -d db
```

### 2. Backend

#### Install Uv 
``` bash
curl -LsSf https://astral.sh/uv/install.sh | sh
```

```bash
cd backend
python -m venv .venv
source .venv/bin/activate     
uv add -r requirements.txt
cp .env.example .env
python scripts/seed.py
uvicorn app.main:app --reload --port 8000
```

The seed command creates the schema and loads the supplied JSON in one command.

### 3. Frontend

In a second terminal:

```bash
cd frontend
npm install
cp .env.local.example .env.local
npm run dev
```

Open http://localhost:3000.

## API

- `GET /api/transactions`
- `GET /api/analytics`
- `GET /api/rewards`
- `GET /api/rewards/balance`
- `POST /api/rewards/redeem`
- `GET /api/health`

Transactions support server-side pagination, category/status/date/amount filters, merchant search, and date/amount sorting.

## Demo behaviour

This is intentionally a single-user demo; authentication was not requested by the brief. The seeded account starts with coins calculated from successful positive transactions.

Reward rule:

```text
coins = min(floor(amount / 100), 100)
```

The 100-coin cap is a product assumption documented in `ASSUMPTIONS.md`.

## Tests

```bash
cd backend
pytest
```

## Deployment

A simple deployment is:

- Frontend: Vercel
- Backend: Render/Railway/Fly
- PostgreSQL: Neon/Supabase/Railway

Set:

```text
NEXT_PUBLIC_API_URL=https://your-backend.example.com/api
DATABASE_URL=postgresql+psycopg://...
```

The assignment explicitly allows these hosting choices and asks for either deployed URLs or a short demo video. fileciteturn0file0L76-L82

## Submission checklist

- [ ] Public GitHub repository
- [ ] Frontend URL
- [ ] Backend URL
- [ ] README updated with live URLs
- [ ] ASSUMPTIONS.md
- [ ] DECISIONS.md
- [ ] AI-USAGE.md
- [ ] Meaningful Git commits
- [ ] Optional demo video/tests/accessibility polish

These repository artifacts are specifically requested in the brief. fileciteturn0file0L88-L105
