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
| Backend | Node.js + Express(TypeScript) |
| Web front end | React, TypeScript, Vite |
| Database | MariaDB |
| Mobile | React native (TypeScritp) |
| Cloud | Azure |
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
cp .env.example .env.local
npm run dev
```

Open the Vite URL shown in the terminal. To configure MariaDB and start the API from a
second terminal, follow [src/backend/README.md](src/backend/README.md).

For local development, `VITE_API_BASE_URL` defaults to `http://localhost:3000`.
The API's database and JWT settings must be configured in `src/backend`.

Open the Vite URL shown in the terminal. Registration and login use the API, and customer
tickets load from the authenticated user's ticket endpoint. New tickets are also submitted
to the API. Technician sign-in works, but the backend does not yet expose an assigned-ticket
endpoint, so that page explains the missing integration instead of showing sample tickets.

The GitHub Pages build reads `VITE_API_BASE_URL` from the repository Actions variable of
the same name. Set it to the deployed API URL under **Settings → Secrets and variables →
Actions → Variables**, then rerun the deploy workflow. Without a deployed API, the hosted
frontend cannot register or sign in. The login token stays in memory, so refreshing signs
the user out.

### Tests
```bash
# e.g. dotnet test / npm test / pytest
```

### Mobile app
TODO
<!-- How to build and run it, and how to point it to a local or production API. !-->

## Documentation

| Document | Content |
|----------|---------|
| [docs/proposal.md](docs/proposal.md) | Problem, users, user stories |
| [docs/data-model.md](docs/data-model.md) | ER diagram |
| [docs/architecture.md](docs/architecture.md) | Components and deployment |
| [docs/api/openapi.yaml](docs/api/openapi.yaml) | REST API contract |
| [docs/agent.md](docs/agent.md) | Agent tools and guardrails |
| [docs/decisions/](docs/decisions/) | Architecture decision records |
| [docs/ai-usage-log.md](docs/ai-usage-log.md) | How we used AI tools |
