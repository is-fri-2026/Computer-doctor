import { db } from "../config/database.js";
import type { ResultSetHeader } from "mysql2";

export async function createTicket(
    userId: number,
    description: string
) {
    // Find the customer profile belonging to this user
    const [customers] = await db.execute(
        `SELECT customer_id
         FROM customers
         WHERE user_id = ?`,
        [userId]
    );

    const customerRows = customers as {
        customer_id: number;
    }[];

    if (customerRows.length === 0) {
        throw new Error("Customer profile not found.");
    }

    const customerId = customerRows[0].customer_id;

    // Create the ticket
    const [result] = await db.execute<ResultSetHeader>(
        `INSERT INTO tickets (customer_id, description)
         VALUES (?, ?)`,
        [customerId, description]
    );

    return {
        ticket_id: result.insertId,
        customer_id: customerId,
        description,
        status: "pending"
    };
}

export async function getCustomerTickets(userId: number) {
    const [rows] = await db.execute(
        `SELECT
            t.ticket_id,
            t.description,
            t.status,
            t.date_created,
            t.date_completed
         FROM tickets t
         INNER JOIN customers c
            ON t.customer_id = c.customer_id
         WHERE c.user_id = ?
         ORDER BY t.date_created DESC`,
        [userId]
    );

    return rows;
}

export async function getTicketById(
    ticketId: number,
    userId: number
) {
    const [rows] = await db.execute(
        `SELECT
            t.ticket_id,
            t.description,
            t.status,
            t.date_created,
            t.date_completed
         FROM tickets t
         INNER JOIN customers c
            ON t.customer_id = c.customer_id
         WHERE t.ticket_id = ?
         AND c.user_id = ?`,
        [ticketId, userId]
    );

    const tickets = rows as {
        ticket_id: number;
        description: string;
        status: string;
        date_created: Date;
        date_completed: Date | null;
    }[];

    return tickets[0] ?? null;
}