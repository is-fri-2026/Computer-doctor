
import { Router } from "express";
import { createTechnician } from "../controllers/adminController.js";
import { authenticateToken } from "../middleware/authMiddleware.js";
import { authorizeRoles } from "../middleware/roleMiddleware.js";
import { requirePasswordChangeComplete } from "../middleware/requirePasswordChangeComplete.js";

const router = Router();

router.post(
    "/technicians",
    authenticateToken,
    authorizeRoles("admin"),
    requirePasswordChangeComplete,
    createTechnician
);

export default router;
