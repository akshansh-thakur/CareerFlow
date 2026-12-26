# Phase 3 — Frontend authentication integration

## Frontend setup

Merge this archive's `frontend/` folder into the existing project. Create `frontend/.env` from `.env.example`:

```bash
cd frontend
cp .env.example .env
npm run dev
```

The frontend calls `http://localhost:8080/api/v1` by default. Restart Vite after changing `.env`.

## Backend CORS setup

Copy `backend/internal/middleware/cors.go` into the existing backend. In `backend/cmd/api/main.go`:

1. Add import: `"careerflow/backend/internal/middleware"`
2. Before `routes.Register(...)`, add:

```go
frontendOrigin := os.Getenv("FRONTEND_ORIGIN")
if frontendOrigin == "" {
    frontendOrigin = "http://localhost:5173"
}
router.Use(middleware.CORS(frontendOrigin))
```

3. Add `"os"` to imports if it is not already present.
4. Add `FRONTEND_ORIGIN=http://localhost:5173` to backend `.env`.
5. Restart the Go API.

## Test

1. Open `http://localhost:5173`.
2. Register a student or recruiter.
3. Confirm successful registration opens the authenticated workspace.
4. Sign out, then log in with the same credentials.
5. Refresh the page; `/auth/me` should validate the session and restore the user.

TPO/admin cannot self-register through the public form. Their accounts must be provisioned through a trusted admin process.

## Security note

This development implementation stores the short-lived bearer token in `sessionStorage`. This is convenient for the learning build but remains accessible to JavaScript. For production, prefer secure, HttpOnly, SameSite cookies, CSRF protection, HTTPS, token revocation and rate limiting. The dashboard metrics and opportunities are still demo data at this stage.
