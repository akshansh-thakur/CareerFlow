# CareerFlow

**Integrated Campus Placement & Recruitment Platform**

CareerFlow is a full-stack campus placement and recruitment management platform designed to connect students, recruiters, Training and Placement Officers (TPOs), and administrators through a centralized system.

It streamlines placement activities, student profiles, job opportunities, applications, and applicant management.

## Features

### Authentication and Access Control
- User registration and login.
- JWT-based authentication.
- Password hashing using bcrypt.
- Role-based access for students, recruiters, TPOs, and administrators.

### Student Dashboard
- Create and manage student profiles.
- Maintain academic details, CGPA, branch, and skills.
- Add GitHub, LinkedIn, and resume links.
- Browse placement opportunities.
- Check eligibility criteria.
- Apply for opportunities.
- Track application status and history.

### Recruiter and TPO Dashboard
- Create and manage job opportunities.
- Publish, close, and update job postings.
- Configure eligibility criteria.
- View applicants for opportunities.
- Shortlist, reject, and select applicants.

### Admin Dashboard
- View registered users.
- Manage user roles.
- Activate or deactivate accounts.
- Monitor platform users.

## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React 19, TypeScript, Vite |
| Styling | Tailwind CSS |
| Icons | Lucide React |
| Backend | Go 1.25+, Gin |
| Database | PostgreSQL 17 |
| Database Driver | pgx |
| Authentication | JWT, bcrypt |
| Infrastructure | Docker, Docker Compose |
| Version Control | Git, GitHub |

## Project Structure

```text
CareerFlow/
├── backend/
│   ├── cmd/
│   │   └── api/
│   │       └── main.go
│   ├── internal/
│   │   ├── admin/
│   │   ├── applications/
│   │   ├── auth/
│   │   ├── config/
│   │   ├── database/
│   │   │   └── migrations/
│   │   ├── middleware/
│   │   ├── opportunities/
│   │   └── student/
│   ├── .env.example
│   └── go.mod
├── frontend/
│   ├── src/
│   │   ├── auth/
│   │   ├── lib/
│   │   ├── App.tsx
│   │   ├── AdminDashboard.tsx
│   │   ├── OpportunitiesDashboard.tsx
│   │   ├── StudentDashboard.tsx
│   │   └── StudentOpportunities.tsx
│   ├── .env.example
│   └── package.json
├── docker-compose.yml
├── .gitignore
└── README.md
```

## Prerequisites

Install the following software before setting up CareerFlow:

| Software | Minimum version | Purpose |
|---|---|---|
| Go | 1.25+ | Backend development |
| Node.js | 20+ | Frontend runtime |
| npm | Compatible with Node.js | Frontend dependencies |
| Docker Engine / Docker Desktop | Latest stable | PostgreSQL container |
| Docker Compose | V2 | Database management |
| Git | Latest stable | Repository management |

## System Requirements and Installation

### 1. Arch Linux

Install all required packages using Pacman:

```bash
sudo pacman -Syu
sudo pacman -S --needed go nodejs npm docker docker-compose git
```

Install and enable Docker:

```bash
sudo systemctl enable --now docker
```

Verify installations:

```bash
go version
node --version
npm --version
docker --version
docker compose version
git --version
```

If you want to run Docker without `sudo`:

```bash
sudo usermod -aG docker "$USER"
```

Log out and log back in for the group change to take effect.

> **Security note:** Membership in the Docker group grants privileges effectively equivalent to root access.

### 2. macOS

#### Install Homebrew

If Homebrew is not installed, open Terminal and run:

```bash
/bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"
```

#### Install Go, Node.js and Git

```bash
brew update
brew install go node git
```

#### Install Docker Desktop

Download and install Docker Desktop:

https://www.docker.com/products/docker-desktop/

Alternatively, install it using Homebrew:

```bash
brew install --cask docker
```

Open Docker Desktop and wait until the Docker engine is running.

#### Verify installations

```bash
go version
node --version
npm --version
git --version
docker --version
docker compose version
```

### 3. Windows

#### Install Go

Download and install Go for Windows:

https://go.dev/dl/

Follow the installer instructions and verify:

```powershell
go version
```

#### Install Node.js and npm

Download the Node.js LTS installer:

https://nodejs.org/en/download/

npm is included with Node.js.

Verify:

```powershell
node --version
npm --version
```

#### Install Git

Download Git for Windows:

https://git-scm.com/download/win

Verify:

```powershell
git --version
```

#### Install Docker Desktop

Download Docker Desktop:

https://www.docker.com/products/docker-desktop/

For the recommended setup:
- Enable the WSL 2 backend during installation.
- Ensure WSL 2 is installed and enabled.
- Start Docker Desktop.
- Wait until the Docker engine is running.

If WSL is not installed, open PowerShell as Administrator:

```powershell
wsl --install
```

Restart Windows if requested.

Verify Docker:

```powershell
docker --version
docker compose version
```

## Verify Your Development Environment

Run the following commands in your terminal or PowerShell:

```bash
go version
node --version
npm --version
git --version
docker --version
docker compose version
```

If all commands return version information, your environment is ready for CareerFlow setup.

**Note:** Docker Desktop is recommended for macOS and Windows. On Arch Linux, Docker Engine with the Compose plugin is sufficient.

## Installation and Setup

### 1. Clone the Repository

```bash
git clone https://github.com/akshansh-thakur/CareerFlow.git
cd CareerFlow
```

### 2. Start PostgreSQL

The project includes a Docker Compose configuration for PostgreSQL 17.

```bash
docker compose up -d db
```

Check the database container:

```bash
docker compose ps
```

The development database uses:

| Setting | Value |
|---|---|
| Database | careerflow |
| Username | careerflow |
| Password | careerflow_dev_password |
| Host | localhost |
| Port | 5432 |

These are development credentials only. Change them before using a publicly accessible production database.

### 3. Configure the Backend

Navigate to the backend directory:

```bash
cd backend
```

Create the environment file:

```bash
cp .env.example .env
```

Configure `backend/.env`:

```env
APP_ENV=development
APP_PORT=8080

DATABASE_URL=postgres://careerflow:careerflow_dev_password@localhost:5432/careerflow?sslmode=disable

JWT_SECRET=replace-with-at-least-32-random-characters
JWT_TTL_HOURS=24

FRONTEND_ORIGIN=http://localhost:5173
```

Generate a secure JWT secret:

```bash
openssl rand -base64 48
```

Replace the placeholder with the generated value.

Install Go dependencies:

```bash
go mod download
```

### 4. Start the Backend

From the `backend` directory:

```bash
go run ./cmd/api
```

The backend will:
- Load environment configuration.
- Connect to PostgreSQL.
- Automatically apply database migrations.
- Initialize authentication and API routes.
- Start the Gin HTTP server.

Backend URL:

```text
http://localhost:8080
```

Health check:

```text
http://localhost:8080/health
```

API base URL:

```text
http://localhost:8080/api/v1
```

Keep this terminal running.

### 5. Configure the Frontend

Open another terminal:

```bash
cd CareerFlow/frontend
```

Create the frontend environment file:

```bash
cp .env.example .env
```

Configure `frontend/.env`:

```env
VITE_API_BASE_URL=http://localhost:8080/api/v1
```

Install dependencies:

```bash
npm install
```

### 6. Start the Frontend

```bash
npm run dev
```

Open the application:

```text
http://localhost:5173
```

The frontend should now communicate with the Go backend and PostgreSQL database.

## Creating an Administrator Account

Public registration supports student and recruiter accounts.

To create an administrator:

1. Register an account through the application.
2. Connect to the PostgreSQL database.
3. Update the account role.

For the local Docker database:

```bash
docker exec -it careerflow-db psql -U careerflow -d careerflow
```

Execute:

```sql
UPDATE users
SET role = 'admin'
WHERE email = 'your-email@example.com'
RETURNING id, full_name, email, role;
```

Exit PostgreSQL:

```sql
\q
```

Log out and log back in to obtain a JWT containing the updated role.

Use the same controlled database procedure to assign the `tpo` role when needed.

## Building the Application

### Frontend Production Build

```bash
cd frontend
npm run build
```

The compiled frontend is generated in:

```text
frontend/dist/
```

### Backend Build

```bash
cd backend
go build ./...
```

## API Overview

The backend exposes versioned REST API endpoints.

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/health` | Health check |
| POST | `/api/v1/auth/register` | Register |
| POST | `/api/v1/auth/login` | Login |
| GET | `/api/v1/auth/me` | Current user |
| GET | `/api/v1/admin/users` | List users |
| PATCH | `/api/v1/admin/users/:id/role` | Update user role |
| PATCH | `/api/v1/admin/users/:id/status` | Update account status |
| POST | `/api/v1/students/profile` | Create student profile |
| GET | `/api/v1/students/profile` | Get student profile |
| PUT | `/api/v1/students/profile` | Update student profile |
| GET | `/api/v1/opportunities` | List opportunities |
| POST | `/api/v1/opportunities` | Create opportunity |
| PUT | `/api/v1/opportunities/:id` | Update opportunity |
| PATCH | `/api/v1/opportunities/:id/status` | Update opportunity status |
| POST | `/api/v1/opportunities/:id/applications` | Apply for opportunity |
| GET | `/api/v1/applications/me` | View own applications |
| GET | `/api/v1/opportunities/:id/applications` | View applicants |
| PATCH | `/api/v1/applications/:id/status` | Update application status |

Protected endpoints require a JWT bearer token:

```http
Authorization: Bearer YOUR_ACCESS_TOKEN
```

## Environment Variables

### Backend

| Variable | Description |
|---|---|
| `APP_ENV` | Application environment |
| `APP_PORT` | Backend server port |
| `DATABASE_URL` | PostgreSQL connection string |
| `JWT_SECRET` | JWT signing secret |
| `JWT_TTL_HOURS` | JWT expiration in hours |
| `FRONTEND_ORIGIN` | Allowed frontend origin for CORS |

### Frontend

| Variable | Description |
|---|---|
| `VITE_API_BASE_URL` | Backend API base URL |

Never commit actual `.env` files or production credentials.

## Security

CareerFlow includes:
- JWT-based authentication.
- Bcrypt password hashing.
- Role-based access control.
- Protected API routes.
- Server-side eligibility checks.
- Environment-based secret configuration.
- Database constraints for application uniqueness.

**Production deployment requires additional security review**, including rate limiting, email verification, secure cookie/session considerations, HTTPS, monitoring, privacy controls, and protection of personal student information.

Do not use real student or recruiter information in an unreviewed deployment.

## Contributing

Contributions and improvements are welcome.

1. Fork the repository.
2. Create a feature branch.
3. Make your changes.
4. Test frontend and backend builds.
5. Submit a pull request.

## License

A license has not yet been specified. All rights remain with the copyright holder unless a license is added to this repository.
