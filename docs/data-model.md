# Data Model

```mermaid

erDiagram
    USER {
        int user_id PK
        string email UK
        string password_hash
        enum role
        timestamp created_at
        timestamp updated_at
    }

    CUSTOMER {
        int customer_id PK
        int user_id FK, UK
        string first_name
        string last_name
        string phone
        string street
        string house_number
        string postal_code
        string city
    }

    TECHNICIAN {
        int technician_id PK
        int user_id FK, UK
        string first_name
        string last_name
        string phone
        date hire_date
        boolean is_active
    }

    TICKET {
        int ticket_id PK
        int customer_id FK
        int technician_id FK
        text description
        enum status
        timestamp date_created
        timestamp date_completed
    }

    TICKET_PHOTOS {
        int photo_id PK
        int ticket_id FK
        string file_path
        timestamp uploaded_at
    }

    TICKET_STATUS_HISTORY {
        int history_id PK
        int ticket_id FK
        int changed_by FK
        enum old_status
        enum new_status
        timestamp changed_at
    }

    USER ||--o| CUSTOMER : has_profile
    USER ||--o| TECHNICIAN : has_profile
    CUSTOMER ||--o{ TICKET : creates
    TECHNICIAN |o--o{ TICKET : handles
    TICKET ||--o{ TICKET_PHOTOS : contains
    TICKET ||--o{ TICKET_STATUS_HISTORY : tracks
    USER ||--o{ TICKET_STATUS_HISTORY : changes

```

## Entities

| Entity | Description | Important rules / constraints |
|--------|-------------|-------------------------------|
| User | Represents a system user who can log in (customer, technician or administrator) | Each user must have a unique email address. Passwords must be hashed. Each user has one role: customer, technician or admin. |
| Customer | Represents a customer who brings a device to a repair shop | Each customer has a unique ID. A customer can create multiple repair tickets |
| Technician | Represents an employee responsible for repairs | Each technician has a unique ID and can be assigned to multiple tickets |
| Tickets | A ticket representing a customers problem | Each ticket belongs to one customer. A ticket has 0 technicians at first and later one assigned to it. Each ticket has a status, creation date and close date. |
Ticket Photos | Represents photos uploaded by customers to provide visual information about a device problem | Each photo belongs to exactly one ticket. A ticket can have multiple photos. The database stores the file path rather than the actual image. |
Ticket Status History | Records the history of status changes for a repair ticket | Each history record belongs to one ticket. It stores the old status, new status, date and time of the change, and the user who made the change. |

## Business rules
| ID | Business rule |
|----|---------------|
| BR-01 | Every user must have a unique email address and a password to access the system. |
| BR-02 | Every user must have an assigned role: customer, technician or admin. |
| BR-03 | A customer can create multiple repair tickets, but each ticket must belong to exactly one customer. |
| BR-04 | A repair ticket can be assigned to zero or one technician. A technician can handle multiple tickets. |
| BR-05 | Every repair ticket must have a description of the reported problem and a creation date. |
| BR-06 | Every repair ticket must have a status, such as pending, in progress, waiting for parts or completed. |
| BR-07 | A repair ticket cannot be marked as completed until the repair has been finished. |
| BR-08 | Only technicians and administrators can modify repair statuses and assign technicians to tickets. |
| BR-09 | Customers can only view their own repair tickets. |
| BR-10 | Administrators have full access to all system functionalities and can manage all users, customers, technicians and repair tickets. |

