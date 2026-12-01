import argon2 from "argon2";
import { db } from "../src/config/database.js";

async function createAdmin() {
    const email = "admin@computerdoctor.com";
    const password = "Admin123!";

    try {
        const passwordHash = await argon2.hash(password);

        await db.execute(
            `INSERT INTO users (email, password_hash, role, has_to_change_pass)
             VALUES (?, ?, 'admin', TRUE)`,
            [email, passwordHash]
        );

        console.log("Admin created successfully.");
        console.log("Email:", email);
        console.log("Password:", password);

    } catch (error) {
        console.error("Failed to create admin:", error);
    } finally {
        await db.end();
    }
}

createAdmin();