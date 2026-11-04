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
flowchart TD
    Dev["Developer"] -->|"Push code"| GitHub["GitHub Repository"]
    GitHub --> Actions["GitHub Actions<br/>Build and Test"]
    Actions -->|"Successful build"| Railway["Railway Cloud"]

    subgraph Railway["Cloud (specific provider to be decided)"]
        Web["Web Frontend"]
        API["Node.js / Express API"]
        DB[("MySQL Database")]

        Web -->|"HTTPS REST requests"| API
        API --> DB
    end

    API -->|"LLM requests"| Gemini["Google Gemini API"]

    Secrets["Environment Variables<br/>API Keys / Credentials"] -.-> API
```
