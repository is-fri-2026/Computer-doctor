export type UserRole = "customer" | "technician" | "admin";

export type TicketStatus =
  | "pending"
  | "assigned"
  | "in_progress"
  | "waiting_for_parts"
  | "completed";

export interface User {
  user_id: number;
  email: string;
  role: UserRole;
  has_to_change_pass?: boolean;
}

export interface Ticket {
  ticket_id: number;
  customer_id: number;
  description: string;
  status: TicketStatus;
  date_created: string;
  date_completed: string | null;
}

export interface TechnicianTicket {
  ticket_id: number;
  description: string;
  status: Exclude<TicketStatus, "pending">;
  date_created: string;
  date_completed: string | null;
  customer_first_name: string;
  customer_last_name: string;
  customer_phone: string | null;
}

export interface AvailableTicket {
  ticket_id: number;
  description: string;
  date_created: string;
  customer_first_name: string;
  customer_last_name: string;
  customer_city: string | null;
}
