# Computer Doctor

A ticket based informatic system for computer related problems and repairs 

## Authors

| Name | GitHub | Main responsibilities |
|------|--------|-----------------------|
| Kiril Stoilkov | KirilOMG1 | Front-end |
| Boštjan Skubic | BigBosko | Back-end and middleware |

<!-- Lab repository: one row. Project repository: both team members. -->

## Live system

| Part | URL |
|------|-----|
| Web app | [Computer Doctor](https://is-fri-2026.github.io/Computer-doctor/) |
| Admin sign-in | [Computer Doctor admin](https://is-fri-2026.github.io/Computer-doctor/admin/) |
| API (+ docs) | Not deployed |
| Health check | Not deployed |
| Mobile app | Not deployed |

## Architecture

See [docs/architecture.md](docs/architecture.md).

```mermaid
flowchart LR
   Web[Web app] --> API
   Mobile[Mobile app] --> API
   Agent[AI agent] --> API
   API --> DB[(Database)]
   API --> LLM[LLM provider]
```

## Stack

| Part | Technology |
|------|------------|
| Backend | Node.js, Express, TypeScript |
| Web front end | React, TypeScript, Vite |
| Database | MariaDB |
| Mobile | React Native, TypeScript |
| Cloud | Microsoft Azure |
| LLM provider | Google Gemini API |

Reasons: see [docs/decisions/](docs/decisions/).

## Running locally

### Prerequisites
- …

### Configuration (secrets)

Tokens - never hardcoded  
Passwords - hashed  
**Never commit real secrets.**

### Start

```bash
# Frontend (from the repository root)
npm install
cp .env.example src/frontend/.env.local
npm run dev
```

Open the Vite URL shown in the terminal. To configure MariaDB and start the API from a
second terminal, follow [src/backend/README.md](src/backend/README.md).

For local development, `VITE_API_BASE_URL` defaults to `http://localhost:3000`.
The API's database and JWT settings must be configured in `src/backend`.

The React application lives in `src/frontend`; Vite serves it from there and builds to
the repository-level `dist` directory used by GitHub Pages.

Registration and login use the API, and customer tickets load from the authenticated user's
ticket endpoint. New tickets are also submitted to the API. Technicians can view available
tickets, claim one, and update its status through the technician API.

Admin sign-in is separate from the customer/technician login at `/Computer-doctor/admin/`.
The admin API can create technician accounts. The default admin's first-login password
change flow depends on the backend returning `has_to_change_pass` from login and implementing
`POST /api/auth/change-password`; see [docs/api/admin-frontend-contract.md](docs/api/admin-frontend-contract.md).

The GitHub Pages build reads `VITE_API_BASE_URL` from the repository Actions variable of
the same name. Set it to the deployed API URL under **Settings → Secrets and variables →
Actions → Variables**, then rerun the deploy workflow. Without a deployed API, the hosted
frontend cannot register or sign in. The login token stays in memory, so refreshing signs
the user out.

## Running with Docker

### Prerequisites
- Docker Desktop
- Docker Compose

### Start

Run from the repository root:

```bash
docker compose up --build -d
```

This starts the following services:

| Service | Technology | Port |
|---------|------------|------|
| Backend | Node.js + Express | 3000 |
| Database | MariaDB 10.4 | 3307 (host) |

The database is automatically initialized  using the existing migration and seed SQL files.

### Stop

Stop and remove containers:

```bash
docker compose down
```

To also remove the database volume and all stored database data:

```bash
docker compose down -v
```

Note: Database data persists between restarts through a Docker volume. Initialization scripts only run when the database volume is first created.

The current Docker configuration is intended for local development and testing. It uses development credentials and HTTP, and must not be exposed directly to the public internet.

## Tests

### Backend

Run from `src/backend`:

```bash
npm test
```

## Mobile app

TODO

<!-- How to build and run it, and how to point it to a local or production API. !-->

## Documentation

| Document | Content |
|----------|---------|
| [docs/proposal.md](docs/proposal.md) | Problem, users, user stories |
| [docs/data-model.md](docs/data-model.md) | ER diagram |
| [docs/architecture.md](docs/architecture.md) | Components and deployment |
| [docs/api/openapi.yaml](docs/api/openapi.yaml) | REST API contract |
| [docs/api/admin-frontend-contract.md](docs/api/admin-frontend-contract.md) | Admin UI API contract pending backend implementation |
| [docs/agent.md](docs/agent.md) | Agent tools and guardrails |
| [docs/decisions/](docs/decisions/) | Architecture decision records |
| [docs/ai-usage-log.md](docs/ai-usage-log.md) | How we used AI tools |
