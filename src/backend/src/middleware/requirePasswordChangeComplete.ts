import type { Response, NextFunction } from "express";
import type { AuthRequest } from "./authMiddleware.js";
import { db } from "../config/database.js";

export async function requirePasswordChangeComplete(
    req: AuthRequest,
    res: Response,
    next: NextFunction
) {
    try {
        const [rows] = await db.execute(
            `SELECT has_to_change_pass
             FROM users
             WHERE user_id = ? AND role = 'admin'`,
            [req.user!.user_id]
        );
        const users = rows as { has_to_change_pass: number | boolean }[];

        if (users.length === 0 || Boolean(users[0].has_to_change_pass)) {
            return res.status(403).json({
                message: "Change the initial administrator password before using this feature."
            });
        }

        next();
    } catch (error) {
        console.error("Administrator password status check error:", error);
        return res.status(500).json({
            message: "Could not verify the administrator password status."
        });
    }
}
