import { Router } from "express";
import { getMyTickets, updateTicketStatus, getAvailableTicketsController, claimTicketController } from "../controllers/technicianController.js";
import { authenticateToken } from "../middleware/authMiddleware.js";
import { authorizeRoles } from "../middleware/roleMiddleware.js";


const router = Router();

router.get(
    "/tickets",
    authenticateToken,
    authorizeRoles("technician"),
    getMyTickets
);

router.patch(
    "/tickets/:id/status",
    authenticateToken,
    authorizeRoles("technician"),
    updateTicketStatus
);

router.get(
    "/available-tickets",
    authenticateToken,
    authorizeRoles("technician"),
    getAvailableTicketsController
);

router.patch(
    "/tickets/:id/claim",
    authenticateToken,
    authorizeRoles("technician"),
    claimTicketController
);

export default router;