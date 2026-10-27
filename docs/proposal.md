# Project Proposal

## Problem
Small PC repair shops usually track repairs on random pieces of paper, emails, or Excel sheets. Customers call every day asking if their PC is fixed, and technicians waste time answering phones instead of actually fixing hardware. We want to build a simple system to manage repair tickets and inventory so everything is in one place.

## Users and roles
| Role | Description | What they can do |
|------|-------------|------------------|
| **Customer** | Someone bringing in a broken device. | Open repair tickets, check if their PC is fixed. |
| **Technician** | The shop worker fixing the computers. | Read tickets, change status, and add parts from the inventory to the ticket. |

## User stories

| # | Story | Priority | Milestone | Issue |
|---|-------|----------|-----------|-------|
| 1 | As a Customer, I want to open a repair ticket and describe the problem, so the shop knows what's wrong before I arrive. | M | midterm | #1 |
| 2 | As a Technician, I want to add parts (like a new SSD or RAM) to a ticket, so the total repair cost updates automatically. | M | midterm | #2 |
| 3 | As a Customer, I want to approve or reject the cost of replacement parts, so I don't get a surprise 300€ bill. | S | final | #3 |
| 4 | As a Technician, I want to change the ticket status (e.g., "Waiting for parts" or "Done"), so both me and the customer know the status of the ticket | M | midterm | #4 |
| 5 | As a Customer, I want to see a list of my active and old tickets, so I can check my repair history. | M | midterm | #5 |

### Acceptance criteria (example for story 2)
- **Given** I am logged in as a Technician and looking at an open ticket.
- **When** I search for a part like "RX 5600 XT" in the inventory and click add.
- **Then** the part shows up on the ticket, the stock goes down by one, and the ticket's total price goes up.

## Mobile app use case
Mobile app with which users can submit tickets to describe their problem to the technitian.

AI features
- **LLM feature:** Auto-tagging tickets. When a customer types something messy like "my screen is glitching and the case is super hot", the LLM reads it and automatically assigns tags like "GPU Issue" and "Overheating" so the tech knows what to look for first.
- **Agent task:** "Check what is happening with my laptop, tell me what the tech wrote, and if it just needs me to approve the new fan, do it." The agent fetches the API, summarizes the status, and prepares the approval (but forces a final yes/no UI click from the user).

## Plan
| Milestone | Stories / features |
|-----------|--------------------|
| Midterm (week 7) | user authentication, database and datamodel, REST API, customer ticket system,  status update, spare part availability, |
| Final (week 12) | mobile app, ai assisten, cloud deployment |

## Risks
ponavljamo predmet
