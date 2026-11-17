# Project Proposal

## Problem
Small PC repair shops usually track repairs on random pieces of paper, emails, or Excel sheets. Customers call every day asking if their PC is fixed, and technicians waste time answering phones instead of actually fixing hardware. We want to build a simple system to manage repair tickets and inventory so everything is in one place.

## Users and roles
| Role | Description | What they can do |
|------|-------------|------------------|
| **Customer** | Someone bringing in a broken device. | Open repair tickets, check if their PC is fixed. |
| **Technician** | The shop worker fixing the computers. | Read tickets, change status |

## User stories

| # | Story | Priority | Milestone | Issue |
|---|-------|----------|-----------|-------|
| 1 | As a Customer, I want to open a repair ticket and describe the problem, so the shop knows what's wrong before I arrive. | M | midterm | #1 |
| 2 | As a Technician, I want to change the ticket status (e.g., "Waiting for parts" or "Done"), so both me and the customer know the status of the ticket | M | midterm | #2 |
| 3 | As a Customer, I want to see a list of my active and old tickets, so I can check my repair history. | S | final | #3 |
| 4 | As an Admin, I want to create and manage technician accounts, so technicians can access the system. | M | final | #4 |
| 5 | As a technician, I want to view a list of assigned repair tickets, to see which repairs I am responsible for. | M | final | #5 |
| 6 | As a customer I want to have access the system trough a mobile app | M | final | #6 |

### Acceptance criteria (Story 1 – Create a repair ticket)

- **Given** I am logged in as a Customer.
- **When** I submit a repair ticket with a description of the problem.
- **Then** a new ticket is created and associated with my account.

- **Given** I am creating a repair ticket.
- **When** I submit the form without a problem description.
- **Then** the system asks me to provide one.

### Acceptance criteria (Story 2 – Change ticket status)

- **Given** I am logged in as a Technician and viewing a ticket assigned to me.
- **When** I change its status to "In progress", "Waiting for parts" or "Done".
- **Then** the new status is saved and visible to the customer.

- **Given** I am logged in as a Customer.
- **When** I view one of my repair tickets.
- **Then** I can see its current status but cannot change it.

### Acceptance criteria (Story 3 – View repair history)

- **Given** I am logged in as a Customer with existing repair tickets.
- **When** I open the "My Tickets" page.
- **Then** I see a list of my active and completed repair tickets.

- **Given** I am viewing my repair tickets.
- **When** I select a specific ticket.
- **Then** I can see its description and current status.

### Acceptance criteria (Story 4 – Manage technician accounts)

- **Given** I am logged in as an Admin.
- **When** I create a technician account with the required information.
- **Then** the account is created and the technician can log in.

- **Given** I am logged in as a Technician.
- **When** I try to access technician account management.
- **Then** access is denied.

### Acceptance criteria (Story 5 – View assigned repair tickets)

- **Given** I am logged in as a Technician with assigned repair tickets.
- **When** I open the "My Assigned Tickets" page.
- **Then** I see all tickets assigned to me.

- **Given** I am viewing an assigned ticket.
- **When** I open its details.
- **Then** I can see the problem description, customer information and current status.

### Acceptance criteria (Story 6 – Mobile application)

- **Given** I am a Customer with an existing account.
- **When** I log in through the mobile application.
- **Then** I can access my account and view my repair tickets.

- **Given** I am logged in through the mobile application.
- **When** I create a repair ticket or view an existing one.
- **Then** the information is saved and synchronized with the web application.

## Mobile app use case
Mobile app with which users can submit tickets to describe their problem to the technitian.

AI features
- **LLM feature:** Auto-tagging tickets. When a customer types something messy like "my screen is glitching and the case is super hot", the LLM reads it and automatically assigns tags like "GPU Issue" and "Overheating" so the tech knows what to look for first.
- **Agent task:** "Check what is happening with my laptop, tell me what the tech wrote, and if it just needs me to approve the new fan, do it." The agent fetches the API, summarizes the status, and prepares the approval (but forces a final yes/no UI click from the user).

## Plan
| Milestone | Stories / features |
|-----------|--------------------|
| Midterm (week 7) | user authentication, database and datamodel, REST API, customer ticket system,  status update |
| Final (week 12) | mobile app, ai assistant, cloud deployment |

## Risks
ponavljamo predmet
