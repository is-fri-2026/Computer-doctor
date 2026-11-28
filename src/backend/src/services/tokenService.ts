
import jwt from "jsonwebtoken";

function getJwtSecret(): string {
    const secret = process.env.JWT_SECRET;

    if (!secret) {
        throw new Error("JWT_SECRET is not configured");
    }

    return secret;
}

export function generateToken(userId: number, role: string) {
    return jwt.sign(
        {
            user_id: userId,
            role: role
        },
        getJwtSecret(),
        {
            expiresIn: "1h"
        }
    );
}
