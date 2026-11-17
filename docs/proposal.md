# Project Proposal

## Problem
Small PC repair shops usually track repairs on random pieces of paper, emails, or Excel sheets. Customers call every day asking if their PC is fixed, and technicians waste time answering phones instead of actually fixing hardware. We want to build a simple system to manage repair tickets and inventory so everything is in one place.

## Users and roles
| Role | Description | What they can do |
|------|-------------|------------------|
| **Customer** | Someone bringing in a broken device. | Open repair tickets, check if their PC is fixed. |
| **Technician** | The shop worker fixing the computers. | Read tickets, change status |
| **Admin** | The shop manager responsible for access and oversight. | Manage technician accounts, users and all tickets |

## User stories

| # | Story | Priority | Milestone | Issue |
|---|-------|----------|-----------|-------|
| 1 | As a Customer, I want to open a repair ticket and describe the problem, so the shop knows what's wrong before I arrive. | M | midterm | #5 |
| 2 | As a Technician, I want to change the ticket status (e.g., "Waiting for parts" or "Done"), so both me and the customer know the status of the ticket | M | midterm | #6 |
| 3 | As a Customer, I want to see a list of my active and old tickets, so I can check my repair history. | S | final | #7 |
| 4 | As an Admin, I want to create and manage technician accounts, so technicians can access the system. | M | final | #8 |
| 5 | As a technician, I want to view a list of assigned repair tickets, to see which repairs I am responsible for. | M | final | #9 |
| 6 | As a Customer, I want to use the system from my phone, so I can report a problem with a photo and receive status updates without calling the shop. | M | final | #10 |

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
- **When** I create a repair ticket and attach a photo of the broken device.
- **Then** the ticket and photo are saved and available to the technician in the web application.

- **Given** I have an active repair ticket.
- **When** its status changes.
- **Then** I receive a notification on my phone and can open the updated ticket.

## Mobile app use case
Customers may be away from a computer when a device breaks, so the mobile app lets them
submit a ticket with a description and a photo of the problem. It also sends a notification
when the technician changes the ticket status, which avoids repeated calls to the shop.

AI features
- **Agent task:** "Check what is happening with my laptop and tell me what the technician wrote." The agent reads the ticket, its description, status and assigned technician through the API, then summarizes the information for the customer. In this version the agent does not approve parts or change ticket data because those entities are not part of the model.

## Plan
| Milestone | Stories / features |
|-----------|--------------------|
| Midterm (week 8) | project proposal, data model, architecture and authentication design |
| Final (week 12) | database and REST API implementation, customer ticket workflow, status updates, mobile app, AI assistant and cloud deployment |

## Risks
| Risk | Plan |
|------|------|
| The API, database and client may take longer than expected. | Implement the ticket workflow first, keep the API small, and test each endpoint before starting the mobile work. |
| Incorrect authorization could expose another customer's tickets. | Enforce ownership checks in the service layer and test customer, technician and admin access separately. |
| The AI assistant could summarize a ticket incorrectly. | Keep the first version read-only, show the source ticket fields in the response, and do not let the agent make changes. |
| Mobile notifications may not work consistently on every device. | Treat in-app status refresh as the fallback and test notifications on both Android and iOS before deployment. |
