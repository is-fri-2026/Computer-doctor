# AI Usage Log

Log every **meaningful** use of AI tools (not tab completions or one-line fixes).
The rules are in `AI-POLICY.md` in the course materials repository.

| Date | Who | Tool | What we asked / delegated | Result: kept / changed / rejected, and why |
|------|-----|------|---------------------------|--------------------------------------------|
| 2026-11-28 | @BigBosko | GPT-6 | Help design and implement the backend structure using Node.js, Express, TypeScript and MariaDB. | Kept, used a modular structure separating routes, controllers, services, middleware and database configuration. |
| 2026-11-28 | @KirilOMG1 | GitHub Copilot | Connect the React registration, login and customer ticket screens to the existing API. | Kept after checking payloads and responses against the backend controllers; verified the browser flow against a local API stub. |
2026-11-28 | @BigBosko | GPT-6 | Generate customer registration and login functionality using Argon2id password hashing and token (JWT) authentication. | Kept |
2026-11-28 | @BigBosko | GPT-6 | Generate JWT authentication middleware and role-based authorization middleware. | Kept |
2026-11-28 | @BigBosko | GPT-6 |Generate ticket creation, customer ticket listing and individual ticket retrieval endpoints. |  Kept |
| 2026-11-28 | @KirilOMG1 | GitHub Copilot | Add local database setup matching the existing registration and ticket SQL queries. | Kept after checking table and column names against the backend services. |
| 2026-11-30 | @KirilOMG1 | GitHub Copilot | Move the React app into `src/frontend` and add admin sign-in, first-login password change, and technician creation screens. | Reviewed the frontend API calls and documented the request/response contract for the backend work that is still pending. |
| 2026-11-29 | @KirilOMG1 | GitHub Copilot | I used Copilot to connect the React login, registration and ticket pages to the backend API. I checked the API fields and tested registration, login and creating a ticket locally. | Kept the changes after confirming the ticket was still there after refreshing the page. |
| 2026-11-30 | @BigBosko | GPT-6 | Assistance writing  backend tests with Supertest, configuring Github Actions CI and troubleshooting CI errors | Implemented 6 backend tests, configured automated CI checks, fixed MariaDB SSL connection issues. All tests and CI checks passed | 
| 2026-11-30 | @BigBosko | GPT-6 | Assistance configuring Docker for the backend and MariaDB, creating Dockerfile and Docker compose. | Kept, because successfully the docker images and started the backend and MariaDB containers. Verified that the app works correctly inside the containers |
| 2026-11-30 | @BigBosko | GPT-6 | Assistance writing API functionality for admin creating Technician accounts, assigning tickets and managing ticket status  | Kept |
| 2026-11-30 | @KirilOMG1 | GitHub Copilot | Update the customer ticket screen to match the current Pending and Assigned API statuses. | Kept after checking both status values, filtering, and the ticket progress display with mocked API responses. |
| 2026-12-01 | @KirilOMG1 | GitHub Copilot | Connect the technician dashboard to ticket APIs and implement the admin first-login password change flow. | Kept after adding authenticated API calls, the password-change migration and endpoint, and verifying frontend build, backend integration tests, and OpenAPI lint. |


## Lessons learned
- Logically seperating router, controllers, services and middleware makes the backend easier to maintain
- JWT authentication allows the backend user to identify without login sessions
- learned how to write automated API tests using Supertest, configure GitHub actions, execute database migrations and seed data in CI
- Learned how to create Docker images using Dockerfiles, manage multiple containers with Docker Compose, configure communication between containers and run and test the backend inside a containerized environment.

