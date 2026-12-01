
import type { Request, Response } from "express";
import type { AuthRequest } from "../middleware/authMiddleware.js";
import { changeAdminPassword, registerCustomer, loginUser } from "../services/authService.js";

export async function register(req: Request, res: Response) {
    try {
        const { email, password, first_name, last_name } = req.body;

        // Validate required fields
        if (
            typeof email !== "string" ||
            typeof password !== "string" ||
            typeof first_name !== "string" ||
            typeof last_name !== "string" ||
            !email.trim() ||
            !password ||
            !first_name.trim() ||
            !last_name.trim()
        ) {
            return res.status(400).json({
                message: "All fields are required."
            });
        }

        if (password.length < 8) {
            return res.status(400).json({
                message: "Password must be at least 8 characters."
            });
        }

        const customer = await registerCustomer({
            email: email.trim().toLowerCase(),
            password,
            first_name: first_name.trim(),
            last_name: last_name.trim()
        });

        return res.status(201).json({
            message: "Registration successful.",
            customer
        });

    } catch (error) {
        // Email already exists
        if (
            typeof error === "object" &&
            error !== null &&
            "code" in error &&
            error.code === "ER_DUP_ENTRY"
        ) {
            return res.status(409).json({
                message: "An account with this email already exists."
            });
        }

        console.error("Registration error:", error);

        return res.status(500).json({
            message: "Internal server error."
        });
    }
}


export async function login(req: Request, res: Response) {
    try {
        const { email, password } = req.body;

        // Validate input
        if (
            typeof email !== "string" ||
            typeof password !== "string" ||
            !email.trim() ||
            !password
        ) {
            return res.status(400).json({
                message: "Email and password are required."
            });
        }

        // Authenticate user
        const result = await loginUser(
            email.trim().toLowerCase(),
            password
        );

        if (!result) {
            return res.status(401).json({
                message: "Invalid email or password."
            });
        }

        return res.status(200).json({
            message: "Login successful.",
            user: {
                user_id: result.user_id,
                email: result.email,
                role: result.role,
                has_to_change_pass: result.has_to_change_pass
            },
            token: result.token
        });

    } catch (error) {
        console.error("Login error:", error);

        return res.status(500).json({
            message: "Internal server error."
        });
    }
}

export async function changePassword(req: AuthRequest, res: Response) {
    const { new_password: newPassword } = req.body;

    if (typeof newPassword !== "string" || newPassword.length < 8) {
        return res.status(400).json({
            message: "Password must be at least 8 characters."
        });
    }

    try {
        const updated = await changeAdminPassword(req.user!.user_id, newPassword);
        if (!updated) {
            return res.status(404).json({
                message: "Administrator account not found."
            });
        }

        return res.status(200).json({
            message: "Password updated."
        });
    } catch (error) {
        console.error("Password change error:", error);
        return res.status(500).json({
            message: "Failed to update password."
        });
    }
}

