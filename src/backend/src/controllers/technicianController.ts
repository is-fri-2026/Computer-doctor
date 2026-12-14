import type { Response } from "express";
import type { AuthRequest } from "../middleware/authMiddleware.js";
import { getAssignedTechnicianTickets, updateAssignedTicketStatus, getAvailableTickets, claimTicket  } from "../services/ticketService.js";

export async function getMyTickets(
    req: AuthRequest,
    res: Response
) {
    try {
        const tickets = await getAssignedTechnicianTickets(
            req.user!.user_id
        );

        return res.status(200).json({ tickets });

    } catch (error) {
        console.error("Get technician tickets error:", error);

        return res.status(500).json({
            message: "Failed to retrieve assigned tickets."
        });
    }
}


export async function updateTicketStatus(
    req: AuthRequest,
    res: Response
) {
    try {
        const ticketId = Number(req.params.id);
        const { status } = req.body;

        if (!Number.isInteger(ticketId) || ticketId <= 0) {
            return res.status(400).json({
                message: "Invalid ticket ID."
            });
        }

        const validStatuses = [
			"pending",
            "assigned",
            "in_progress",
            "completed",
            "cancelled"
        ] as const;

        if (
            typeof status !== "string" ||
            !validStatuses.includes(status as typeof validStatuses[number])
        ) {
            return res.status(400).json({
                message: "Invalid ticket status."
            });
        }

        const newStatus = status as typeof validStatuses[number];

        const result = await updateAssignedTicketStatus(
            ticketId,
            req.user!.user_id,
            newStatus
        );

        if (result.error === "not_found") {
            return res.status(404).json({
                message: "Assigned ticket not found."
            });
        }

        return res.status(200).json({
            message: "Ticket status updated successfully."
        });

    } catch (error) {
        console.error("Update ticket status error:", error);

        return res.status(500).json({
            message: "Failed to update ticket status."
        });
    }
}


export async function getAvailableTicketsController(
    req: AuthRequest,
    res: Response
) {
    try {
        const tickets = await getAvailableTickets();

        return res.status(200).json({ tickets });

    } catch (error) {
        console.error("Get available tickets error:", error);

        return res.status(500).json({
            message: "Failed to retrieve available tickets."
        });
    }
}

export async function claimTicketController(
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

        const result = await claimTicket(
            ticketId,
            req.user!.user_id
        );

        if (result.error === "technician_not_found") {
            return res.status(403).json({
                message: "Active technician account required."
            });
        }

        if (result.error === "ticket_not_found") {
            return res.status(404).json({
                message: "Ticket not found."
            });
        }

        if (result.error === "ticket_not_available") {
            return res.status(409).json({
                message: "Ticket is no longer available."
            });
        }

        return res.status(200).json({
            message: "Ticket claimed successfully."
        });

    } catch (error) {
        console.error("Claim ticket error:", error);

        return res.status(500).json({
            message: "Failed to claim ticket."
        });
    }
}

