
import { Router } from "express";
import { createTechnician } from "../controllers/adminController.js";
import { authenticateToken } from "../middleware/authMiddleware.js";
import { authorizeRoles } from "../middleware/roleMiddleware.js";

const router = Router();

router.post(
    "/technicians",
    authenticateToken,
    authorizeRoles("admin"),
    createTechnician
);

export default router;
