# Data Model

Replace the example with your own model. Requirements: at least 3 entities, one 1:N and one M:N relationship.

```mermaid
erDiagram
    USER {
        int user_id PK
        string email
        string password_hash
        string role
    }

    CUSTOMER {
        int customer_id PK
        int user_id FK
        string first_name
        string last_name
        string phone
        string address
    }

    TECHNICIAN {
        int technician_id PK
        int user_id FK
        string first_name
        string last_name
        string phone
    }

    TICKET {
        int ticket_id PK
        int customer_id FK
        int technician_id FK
        string description
        string status
        date date_created
        date date_completed
    }


    USER ||--o| CUSTOMER : has_profile
    USER ||--o| TECHNICIAN : has_profile
    CUSTOMER ||--o{ TICKET : creates
    TECHNICIAN |o--o{ TICKET : handles
```

## Entities

| Entity | Description | Important rules / constraints |
|--------|-------------|-------------------------------|
| User | Represents a system user who can log in (customer, technician or administrator | Each user must have a unique email address. Passwords must be hashed. Each user has a role (customer, tehcnician or administrator) |
| Customer | Represents a customer who brings a device to a repair shop | Each customer has a unique ID. A customer can create multiple repair tickets |
| Technician | Represents an employee responsible for repairs | Each technician has a unique ID and can be assigned to multiple tickets |
| Tickets | A ticket representing a customers problem | Each ticket belongs to one customer. A ticket has 0 technicians at first and later one assigned to it. Each ticket has a status, creation date and close date. |

## Business rules
| ID | Business rule |
|----|---------------|
| BR-01 | Every user must have a unique email address and a password to access the system. |
| BR-02 | Every user must have an assigned role: customer, technician or administrator. |
| BR-03 | A customer can create multiple repair tickets, but each ticket must belong to exactly one customer. |
| BR-04 | A repair ticket can be assigned to zero or one technician. A technician can handle multiple tickets. |
| BR-05 | Every repair ticket must have a description of the reported problem and a creation date. |
| BR-06 | Every repair ticket must have a status, such as pending, in progress, waiting for parts or completed. |
| BR-07 | A repair ticket cannot be marked as completed until the repair has been finished. |
| BR-08 | Only technicians and administrators can modify repair statuses and assign technicians to tickets. |
| BR-09 | Customers can only view their own repair tickets. |
| BR-10 | Administrators have full access to all system functionalities and can manage all users, customers, technicians and repair tickets. |

