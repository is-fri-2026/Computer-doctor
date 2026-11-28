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
| Web app | Not deployed |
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
| Web front end | HTTP, CSS, TypeScript |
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
npm run dev
```

Open the Vite URL shown in the terminal. To run the API and prepare its local MariaDB
database, follow [src/backend/README.md](src/backend/README.md).

The current frontend uses local mock ticket data. Customer and technician actions are
interactive in the browser, but do not yet call the backend API.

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
