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

export async function getAssignedTechnicianTickets(userId: number) {
    const [rows] = await db.execute(
        `SELECT
            t.ticket_id,
            t.description,
            t.status,
            t.date_created,
            t.date_completed,
            c.first_name AS customer_first_name,
            c.last_name AS customer_last_name,
            c.phone AS customer_phone
         FROM tickets t
         INNER JOIN technicians tech
            ON t.technician_id = tech.technician_id
         INNER JOIN customers c
            ON t.customer_id = c.customer_id
         WHERE tech.user_id = ?
         ORDER BY t.date_created DESC`,
        [userId]
    );

    return rows;
}

export async function updateAssignedTicketStatus(
    ticketId: number,
    userId: number,
    newStatus: "in_progress" | "completed"
) {
    const connection = await db.getConnection();

    try {
        await connection.beginTransaction();

        const [rows] = await connection.execute(
            `SELECT t.status
             FROM tickets t
             INNER JOIN technicians tech
                ON t.technician_id = tech.technician_id
             WHERE t.ticket_id = ?
             AND tech.user_id = ?
             FOR UPDATE`,
            [ticketId, userId]
        );

        const tickets = rows as { status: string }[];

        if (tickets.length === 0) {
            await connection.rollback();
            return { error: "not_found" as const };
        }

        const currentStatus = tickets[0].status;

        if (
            (currentStatus === "assigned" && newStatus !== "in_progress") ||
            (currentStatus === "in_progress" && newStatus !== "completed") ||
            (currentStatus !== "assigned" && currentStatus !== "in_progress")
        ) {
            await connection.rollback();
            return { error: "invalid_transition" as const };
        }

        await connection.execute(
            `UPDATE tickets
             SET status = ?,
                 date_completed = CASE
                    WHEN ? = 'completed' THEN CURRENT_TIMESTAMP
                    ELSE NULL
                 END
             WHERE ticket_id = ?`,
            [newStatus, newStatus, ticketId]
        );

        await connection.execute(
            `INSERT INTO ticket_status_history
                (ticket_id, changed_by, old_status, new_status)
             VALUES (?, ?, ?, ?)`,
            [ticketId, userId, currentStatus, newStatus]
        );

        await connection.commit();

        return { success: true as const };

    } catch (error) {
        await connection.rollback();
        throw error;

    } finally {
        connection.release();
    }
}

export async function getAvailableTickets() {
    const [rows] = await db.execute(
        `SELECT
            t.ticket_id,
            t.description,
            t.date_created,
            c.first_name AS customer_first_name,
            c.last_name AS customer_last_name,
            c.city AS customer_city
         FROM tickets t
         INNER JOIN customers c
            ON t.customer_id = c.customer_id
         WHERE t.status = 'pending'
         AND t.technician_id IS NULL
         ORDER BY t.date_created ASC`
    );

    return rows;
}

export async function claimTicket(
    ticketId: number,
    userId: number
) {
    const connection = await db.getConnection();

    try {
        await connection.beginTransaction();

        // Find the technician
        const [technicianRows] = await connection.execute(
            `SELECT technician_id
             FROM technicians
             WHERE user_id = ?
             AND is_active = TRUE`,
            [userId]
        );

        const technicians = technicianRows as {
            technician_id: number;
        }[];

        if (technicians.length === 0) {
            await connection.rollback();
            return { error: "technician_not_found" as const };
        }

        // Lock the ticket so another technician cannot claim it simultaneously
        const [ticketRows] = await connection.execute(
            `SELECT status, technician_id
             FROM tickets
             WHERE ticket_id = ?
             FOR UPDATE`,
            [ticketId]
        );

        const tickets = ticketRows as {
            status: string;
            technician_id: number | null;
        }[];

        if (tickets.length === 0) {
            await connection.rollback();
            return { error: "ticket_not_found" as const };
        }

        if (
            tickets[0].status !== "pending" ||
            tickets[0].technician_id !== null
        ) {
            await connection.rollback();
            return { error: "ticket_not_available" as const };
        }

        // Assign ticket to technician
        await connection.execute(
            `UPDATE tickets
             SET technician_id = ?,
                 status = 'assigned'
             WHERE ticket_id = ?`,
            [technicians[0].technician_id, ticketId]
        );

        // Record status change
        await connection.execute(
            `INSERT INTO ticket_status_history
                (ticket_id, changed_by, old_status, new_status)
             VALUES (?, ?, 'pending', 'assigned')`,
            [ticketId, userId]
        );

        await connection.commit();

        return { success: true as const };

    } catch (error) {
        await connection.rollback();
        throw error;

    } finally {
        connection.release();
    }
}