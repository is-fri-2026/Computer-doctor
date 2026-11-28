
import type { Request, Response, NextFunction } from "express";
import jwt, { type JwtPayload } from "jsonwebtoken";

function getJwtSecret(): string {
    const secret = process.env.JWT_SECRET;

    if (!secret) {
        throw new Error("JWT_SECRET is not configured");
    }

    return secret;
}

interface TokenPayload extends JwtPayload {
    user_id: number;
    role: string;
}

export interface AuthRequest extends Request {
    user?: {
        user_id: number;
        role: string;
    };
}

export function authenticateToken(
    req: AuthRequest,
    res: Response,
    next: NextFunction
) {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
        return res.status(401).json({
            message: "Authentication token required."
        });
    }

    const token = authHeader.split(" ")[1];

    try {
        const decoded = jwt.verify(token, getJwtSecret());
        if (
            typeof decoded === "string" ||
            typeof decoded.user_id !== "number" ||
            typeof decoded.role !== "string"
        ) {
            return res.status(401).json({
                message: "Invalid token payload."
            });
        }

        req.user = {
            user_id: decoded.user_id,
            role: decoded.role
        };

        next();

    } catch {
        return res.status(401).json({
            message: "Invalid or expired token."
        });
    }
}
