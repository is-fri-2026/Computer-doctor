# Architecture

## Components

```mermaid
flowchart LR
    subgraph Clients
        Web["Web App<br/>HTML / CSS / TypeScript"]
        Mobile["Mobile App<br/>React Native / Expo"]
    end

    subgraph Cloud["Cloud - to be decided"]
        API["REST API<br/>Node.js / Express / TypeScript"]
        Agent["AI Agent"]
        DB[("MySQL Database")]
    end

    Gemini["Google Gemini API"]

    Web -->|HTTPS| API
    Mobile -->|HTTPS + Bearer Token| API
    API --> Agent
    Agent -->|LLM requests| Gemini
    Agent -->|Data access| API
    API --> DB
```

Diagram is being updated as the system evolves

## Layers (backend)
<!-- Presentation → business logic → data access. Name the main projects/modules. -->

## Authentication & authorization
<!-- How users log in, which token/cookie, which roles, where checks happen. -->

## Deployment
<!-- Cloud services used, how CI/CD deploys, where secrets live, where logs are. -->

```mermaid
flowchart LR
    Dev[Push to main] --> CI[GitHub Actions: build + test]
    CI --> Reg[Container registry]
    Reg --> Run[Cloud runtime]
    Run --> DB[(Managed DB)]
```
