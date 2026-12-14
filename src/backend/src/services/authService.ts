import argon2 from "argon2";
import { db } from "../config/database.js";
import type { ResultSetHeader } from "mysql2";
import { generateToken } from "./tokenService.js";


interface RegisterCustomer {
    email: string;
    password: string;
    first_name: string;
    last_name: string;
}

export async function registerCustomer(data: RegisterCustomer) {
    const connection = await db.getConnection();

    try {
        await connection.beginTransaction();

        // Hash the password
        const passwordHash = await argon2.hash(data.password);

        // Create user account
        const [userResult] = await connection.execute<ResultSetHeader>(
            `INSERT INTO users (email, password_hash, role)
             VALUES (?, ?, 'customer')`,
            [data.email, passwordHash]
        );

        const userId = userResult.insertId;

        // Create customer profile
        const [customerResult] = await connection.execute<ResultSetHeader>(
            `INSERT INTO customers (user_id, first_name, last_name)
             VALUES (?, ?, ?)`,
            [userId, data.first_name, data.last_name]
        );

        await connection.commit();

        return {
            user_id: userId,
            customer_id: customerResult.insertId,
            email: data.email
        };

    } catch (error) {
        await connection.rollback();
        throw error;
    } finally {
        connection.release();
    }
}


interface RegisterTechnician {
    email: string;
    password: string;
    first_name: string;
    last_name: string;
    phone: string;
    hire_date: string;
}

export async function registerTechnician(data: RegisterTechnician) {
    const connection = await db.getConnection();

    try {
        await connection.beginTransaction();

        // Hash the password
        const passwordHash = await argon2.hash(data.password);

        // Create user account
        const [userResult] = await connection.execute<ResultSetHeader>(
            `INSERT INTO users (email, password_hash, role)
             VALUES (?, ?, 'technician')`,
            [data.email, passwordHash]
        );

        const userId = userResult.insertId;

        // Create technician profile
        const [technicianResult] = await connection.execute<ResultSetHeader>(
            `INSERT INTO technicians
             (user_id, first_name, last_name, phone, hire_date, is_active)
             VALUES (?, ?, ?, ?, ?, 1)`,
            [
                userId,
                data.first_name,
                data.last_name,
                data.phone,
                data.hire_date
            ]
        );

        await connection.commit();

        return {
            user_id: userId,
            technician_id: technicianResult.insertId,
            email: data.email
        };

    } catch (error) {
        await connection.rollback();
        throw error;
    } finally {
        connection.release();
    }
}


export async function loginUser(email: string, password: string) {
    // Find user by email
    const [rows] = await db.execute(
        `SELECT user_id, email, password_hash, role, has_to_change_pass
         FROM users
         WHERE email = ?`,
        [email]
    );

    const users = rows as {
        user_id: number;
        email: string;
        password_hash: string;
        role: string;
        has_to_change_pass: number | boolean;
    }[];

    if (users.length === 0) {
        return null;
    }

    const user = users[0];

    // Verify password
    const passwordValid = await argon2.verify(
        user.password_hash,
        password
    );

    if (!passwordValid) {
        return null;
    }

    // Generate JWT
    const token = generateToken(user.user_id, user.role);

    return {
        user_id: user.user_id,
        email: user.email,
        role: user.role,
        has_to_change_pass: Boolean(user.has_to_change_pass),
        token
    };
}

export async function changeAdminPassword(userId: number, newPassword: string) {
    const passwordHash = await argon2.hash(newPassword);
    const [result] = await db.execute<ResultSetHeader>(
        `UPDATE users
         SET password_hash = ?, has_to_change_pass = FALSE
         WHERE user_id = ? AND role = 'admin'`,
        [passwordHash, userId]
    );

    return result.affectedRows > 0;
}


