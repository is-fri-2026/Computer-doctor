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
```mermaid
flowchart TD
    Client["Web / Mobile Client"]

    subgraph Backend["Node.js / Express Backend"]
        Presentation["1. Presentation Layer<br/>Routes, Controllers, Middleware"]
        Business["2. Business Logic Layer<br/>Services, Validation, AI Agent"]
        Data["3. Data Access Layer<br/>Repositories, Database Queries"]
    end

    DB[("MySQL Database")]
    Gemini["Google Gemini API"]

    Client -->|"HTTP Request"| Presentation
    Presentation --> Business
    Business --> Data
    Data --> DB

    Business <-->|"LLM Requests / Responses"| Gemini

    DB --> Data
    Data --> Business
    Business --> Presentation
    Presentation -->|"HTTP Response"| Client
```

## Authentication & authorization

```mermaid
flowchart TD
    User["User (Web / Mobile)"]
    Login["Login Request<br/>Email + Password"]
    API["Express API"]
    Verify["Verify Credentials"]
    DB[("MySQL Database")]
    JWT["Generate JWT Access Token"]
    Request["Send API Request<br/>Authorization: Bearer Token"]
    Validate["Validate JWT Token"]
    RBAC["Check User Role<br/>RBAC"]
    Allow{"Authorized?"}
    Resource["Requested Resource / Operation"]
    Deny["403 Forbidden"]
    Unauth["401 Unauthorized"]

    User --> Login
    Login --> API
    API --> Verify
    Verify --> DB
    DB --> Verify
    Verify -->|"Invalid credentials"| Unauth
    Verify -->|"Valid credentials"| JWT
    JWT -->|"Return token"| User

    User --> Request
    Request --> API
    API --> Validate
    Validate -->|"Invalid / expired token"| Unauth
    Validate -->|"Valid token"| RBAC
    RBAC --> Allow
    Allow -->|"Yes"| Resource
    Allow -->|"No"| Deny
```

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
