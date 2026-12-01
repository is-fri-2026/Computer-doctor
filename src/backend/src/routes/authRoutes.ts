import { Router } from "express";
import {
    register,
    login,
    changePassword
} from "../controllers/authController.js";
import { authenticateToken } from "../middleware/authMiddleware.js";
import { authorizeRoles } from "../middleware/roleMiddleware.js";

const router = Router();

router.post("/register", register);
router.post("/login", login);
router.post(
    "/change-password",
    authenticateToken,
    authorizeRoles("admin"),
    changePassword
);

export default router;