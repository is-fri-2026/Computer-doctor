import type { Response } from "express";
import type { AuthRequest } from "../middleware/authMiddleware.js";
import { createTicket, getCustomerTickets, getTicketById } from "../services/ticketService.js";

export async function create(
    req: AuthRequest,
    res: Response
) {
    try {
        const { description } = req.body;

        if (
            typeof description !== "string" ||
            description.trim().length === 0
        ) {
            return res.status(400).json({
                message: "A ticket description is required."
            });
        }

        const ticket = await createTicket(
            req.user!.user_id,
            description.trim()
        );

        return res.status(201).json({
            message: "Ticket created successfully.",
            ticket
        });

    } catch (error) {
        console.error("Ticket creation error:", error);

        return res.status(500).json({
            message: "Failed to create ticket."
        });
    }
}

export async function getMyTickets(
    req: AuthRequest,
    res: Response
) {
    try {
        const tickets = await getCustomerTickets(
            req.user!.user_id
        );

        return res.status(200).json({
            tickets
        });

    } catch (error) {
        console.error("Fetching tickets error:", error);

        return res.status(500).json({
            message: "Failed to fetch tickets."
        });
    }
}

export async function getTicket(
    req: AuthRequest,
    res: Response
) {
    try {
        const ticketId = Number(req.params.id);

        if (!Number.isInteger(ticketId) || ticketId <= 0) {
            return res.status(400).json({
                message: "Invalid ticket ID."
            });
        }

        const ticket = await getTicketById(
            ticketId,
            req.user!.user_id
        );

        if (!ticket) {
            return res.status(404).json({
                message: "Ticket not found."
            });
        }

        return res.status(200).json({
            ticket
        });

    } catch (error) {
        console.error("Fetching ticket error:", error);

        return res.status(500).json({
            message: "Failed to fetch ticket."
        });
    }
}

