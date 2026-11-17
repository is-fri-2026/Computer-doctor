# 0001. Stack choice

- **Status:** proposed
- **Date:** 2026-11-04
- **Deciders:** Team

## Context
The project requires a web application, a REST API, a database, a mobile application and an AI agent powered by and external LLM provider
The primary goal is to minimize the number of different programming languages. Technologies should be relatively easy to learn, set-up and deploy. 

## Options considered
I will compare technologies per project components. Final stack proposal at the end. 

**Web app**
  1. Html, CSS, TypeScript
     Pros: Simple setup, no framework, full control.
     Cons: Harder to maintain and scale, less code reuse.

  2. React + TypeScript
     Pros: Reusable components, large ecosystem, good code organization.
     Cons: Learning curve, additional dependencies.

**Backend**
  1. Node.js + Express + TypeScript
    Pros: Same language as frontend, lightweight, flexible.
    Cons: Requires additional libraries, manual configuration.
  
  2. PHP + Laravel
    Pros: Already familiar with PHP, built-in features, database tools, authentication support.  
    Cons: Introduces a secondary programming language, less code reuse with frontend and mobile,                  Laravel-specific concepts

**Database**
  1. PostgreSQL
    Pros: Powerful SQL features, strong data integrity
    Cons: More complex them necessary

  2. MySQL
    Pros: Already familiar with it, easy deployment, widely used
    Cons: Fewer advanced features than PostgreSQL

  3. SQLite
    Pros: Lightweight, simple setup, no server requirement
    Cons: Less suitable for multi-user cloud app

**Mobile app**
  1. React Native + Expo
    Pros: TypeScript support, code reuse, Android and iOS.
    Cons: Some native features require additional configuration.

  2 Flutter
    Pros: Cross-platform, good performance, customizable UI.
    Cons: Requires learning Dart, less code reuse.

  3. Android studio (Kotlin/Java)
    Pros: Native performance, full Android integration.
    Cons: Android only, separate language and development environment.

**LLM Provider**
  1. OpenAI
    Pros: Extensive model selection, good documentation, structured outputs and function calling.
    Cons: API usage generally requires payment, no general free API tier.
  2. Google Gemini
    Pros: Free API tier, multiple models, structured outputs and function calling, suitable for development and testing.
    Cons: Usage limits on the free tier, potential costs if limits are exceeded, data privacy considerations.

## Decision
We chose

Frontend: Html, CSS, TypeScript
Backend: Node.js + Express + TypeScript
Mobile: React Native + Expo

because it allows us to use TypeScript as the primary programming language. This reduces the number of different technologies we need to learn.
The selected technologies are relatively easy to set up, well documented and suitable for our project requirements. Gemini provides a free API tier suitable for development and testing.

## Consequences
TypeScript can be used across the frontend, backend and mobile application.
Fewer programming languages and technologies need to be learned and maintained.
Easier integration between the frontend, backend and mobile application.
HTML, CSS and TypeScript require less initial setup but may become harder to maintain as the frontend grows.
React Native with Expo simplifies mobile development and testing.
MySQL provides centralized data storage for multiple users.
Gemini's free API tier allows development without initial API costs.
API usage limits and potential costs need to be monitored.
API keys, database credentials and other secrets must be stored securely using environment variables.
The application depends on external services
