import type { Response } from "express";
import { registerTechnician } from "../services/authService.js";
import type { AuthRequest } from "../middleware/authMiddleware.js";

export async function createTechnician(
    req: AuthRequest,
    res: Response
) {
    try {
        const {
            email,
            password,
            first_name,
            last_name,
            phone,
            hire_date
        } = req.body;

        if (
            !email ||
            !password ||
            !first_name ||
            !last_name ||
            !phone ||
            !hire_date
        ) {
            return res.status(400).json({
                message: "All fields are required."
            });
        }

        const technician = await registerTechnician({
            email,
            password,
            first_name,
            last_name,
            phone,
            hire_date
        });

        return res.status(201).json({
            message: "Technician created successfully.",
            technician
        });

    } catch (error) {
        console.error("Create technician error:", error);

        return res.status(500).json({
            message: "Failed to create technician."
        });
    }
}
