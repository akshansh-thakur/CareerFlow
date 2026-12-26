# CareerFlow

Integrated Campus Placement & Recruitment Platform.

## Stack
- Frontend: React + TypeScript + Vite
- Styling: Tailwind CSS
- Backend: Go + Gin
- Database: PostgreSQL
- Local infrastructure: Docker Compose

## Prerequisites
- Go 1.23+
- Node.js 20+
- npm
- Docker + Docker Compose (recommended for PostgreSQL)

## Run locally

### 1. Start PostgreSQL
```bash
docker compose up -d db
```

### 2. Start the API
```bash
cd backend
cp .env.example .env
go mod tidy
go run ./cmd/api
```
API: http://localhost:8080

### 3. Start the frontend
```bash
cd frontend
npm install
npm run dev
```
Frontend: http://localhost:5173

## Initial API
- `GET /health` — API health check
- `GET /api/v1` — API information

## Planned modules
1. Authentication and role-based access (student, recruiter, TPO, admin)
2. Student profiles and resumes
3. Companies and recruiter accounts
4. Job postings and placement drives
5. Eligibility rules and applications
6. Shortlisting and interview scheduling
7. Notifications and placement analytics

## Security baseline
Secrets are loaded from environment variables. Never commit `.env` files or production credentials. Authentication, authorization, input validation, rate limiting, and audit logging will be added before exposing business endpoints.
