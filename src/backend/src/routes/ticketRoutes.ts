import { Router } from "express";
import { create, getMyTickets, getTicket } from "../controllers/ticketController.js";
import { authenticateToken } from "../middleware/authMiddleware.js";
import { authorizeRoles } from "../middleware/roleMiddleware.js";

const router = Router();

router.post(
    "/",
    authenticateToken,
    authorizeRoles("customer"),
    create
);

router.get(
    "/",
    authenticateToken,
    authorizeRoles("customer"),
    getMyTickets
);

router.get(
    "/:id",
    authenticateToken,
    authorizeRoles("customer"),
    getTicket
);


export default router;