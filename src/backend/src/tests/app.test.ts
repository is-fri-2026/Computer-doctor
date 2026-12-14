//run with "npm test"

import { after, describe, it } from "node:test";
import assert from "node:assert";
import argon2 from "argon2";
import request from "supertest";
import app from "../app.js";
import { db } from "../config/database.js";

after(async () => {
    await db.end(); //close connection after test
});

describe("API tests", () => {
    it("GET / should return API status message", async () => {
        const response = await request(app).get("/");

        assert.strictEqual(response.status, 200);
        assert.strictEqual(
            response.text,
            "API is running!"
        );
    });
    it("GET /api/db-test should return successful database connection", async () => {
        const response = await request(app).get("/api/db-test");

        assert.strictEqual(response.status, 200);
        assert.strictEqual(
            response.body.message,
            "Database connection successful!"
        );
    });
    it("POST /api/auth/login should reject invalid credentials", async () => {
        const response = await request(app)
            .post("/api/auth/login")
            .send({
                email: "customer@test.com",
                password: "wrongpassword"
            });

        assert.strictEqual(response.status, 401);
    });
    it("admin can replace the initial password and clear the first-login flag", async () => {
        const email = `admin-${Date.now()}@test.com`;
        const technicianEmail = `technician-${Date.now()}@test.com`;
        const passwordHash = await argon2.hash("initial-password");
        await db.execute(
            `INSERT INTO users (email, password_hash, role, has_to_change_pass)
             VALUES (?, ?, 'admin', TRUE)`,
            [email, passwordHash]
        );

        try {
            const initialLogin = await request(app)
                .post("/api/auth/login")
                .send({ email, password: "initial-password" });

            assert.strictEqual(initialLogin.status, 200);
            assert.strictEqual(initialLogin.body.user.has_to_change_pass, true);

            const blockedCreate = await request(app)
                .post("/api/admin/technicians")
                .set("Authorization", `Bearer ${initialLogin.body.token}`)
                .send({
                    email: technicianEmail,
                    password: "technician-password",
                    first_name: "Test",
                    last_name: "Technician",
                    phone: "040123456",
                    hire_date: "2026-01-01"
                });

            assert.strictEqual(blockedCreate.status, 403);

            const changeResponse = await request(app)
                .post("/api/auth/change-password")
                .set("Authorization", `Bearer ${initialLogin.body.token}`)
                .send({ new_password: "replacement-password" });

            assert.strictEqual(changeResponse.status, 200);

            const updatedLogin = await request(app)
                .post("/api/auth/login")
                .send({ email, password: "replacement-password" });

            assert.strictEqual(updatedLogin.status, 200);
            assert.strictEqual(updatedLogin.body.user.has_to_change_pass, false);

            const createdTechnician = await request(app)
                .post("/api/admin/technicians")
                .set("Authorization", `Bearer ${updatedLogin.body.token}`)
                .send({
                    email: technicianEmail,
                    password: "technician-password",
                    first_name: "Test",
                    last_name: "Technician",
                    phone: "040123456",
                    hire_date: "2026-01-01"
                });

            assert.strictEqual(createdTechnician.status, 201);
        } finally {
            await db.execute("DELETE FROM users WHERE email = ?", [technicianEmail]);
            await db.execute("DELETE FROM users WHERE email = ?", [email]);
        }
    });
    it("GET /api/tickets should reject requests without a token", async () => {
        const response = await request(app).get("/api/tickets");

        assert.strictEqual(response.status, 401);
    });
    it("GET /api/tickets should allow requests with a valid token", async () => {
        const loginResponse = await request(app)
            .post("/api/auth/login")
            .send({
                email: "customer@test.com",
                password: "test"
            });

        const token = loginResponse.body.token;

        const response = await request(app)
            .get("/api/tickets")
            .set("Authorization", `Bearer ${token}`);

        assert.strictEqual(response.status, 200);
    });
    it("POST /api/tickets should create a ticket with a valid token", async () => {
        const loginResponse = await request(app)
            .post("/api/auth/login")
            .send({
                email: "customer@test.com",
                password: "test"
            });

        const token = loginResponse.body.token;

        const response = await request(app)
            .post("/api/tickets")
            .set("Authorization", `Bearer ${token}`)
            .send({
                description: "Test computer repair ticket"
            });

        assert.strictEqual(response.status, 201);
    });
    it("technician can claim a ticket and update its repair status", async () => {
        const customerLogin = await request(app)
            .post("/api/auth/login")
            .send({ email: "customer@test.com", password: "test" });
        const technicianLogin = await request(app)
            .post("/api/auth/login")
            .send({ email: "technician@test.com", password: "test" });
        const createdTicket = await request(app)
            .post("/api/tickets")
            .set("Authorization", `Bearer ${customerLogin.body.token}`)
            .send({ description: "Device: Test laptop\nProblem: Needs repair" });
        const ticketId = createdTicket.body.ticket.ticket_id as number;

        try {
            assert.strictEqual(createdTicket.status, 201);

            const available = await request(app)
                .get("/api/technician/available-tickets")
                .set("Authorization", `Bearer ${technicianLogin.body.token}`);
            assert.strictEqual(available.status, 200);
            assert.ok(available.body.tickets.some((ticket: { ticket_id: number }) => ticket.ticket_id === ticketId));

            const claimed = await request(app)
                .patch(`/api/technician/tickets/${ticketId}/claim`)
                .set("Authorization", `Bearer ${technicianLogin.body.token}`);
            assert.strictEqual(claimed.status, 200);

            const assigned = await request(app)
                .get("/api/technician/tickets")
                .set("Authorization", `Bearer ${technicianLogin.body.token}`);
            const assignedTicket = assigned.body.tickets.find((ticket: { ticket_id: number }) => ticket.ticket_id === ticketId);
            assert.strictEqual(assigned.status, 200);
            assert.strictEqual(assignedTicket.status, "assigned");
            assert.strictEqual(assignedTicket.customer_first_name, "Test");

            for (const status of ["in_progress", "waiting_for_parts", "completed"]) {
                const updated = await request(app)
                    .patch(`/api/technician/tickets/${ticketId}/status`)
                    .set("Authorization", `Bearer ${technicianLogin.body.token}`)
                    .send({ status });
                assert.strictEqual(updated.status, 200);
            }
        } finally {
            if (Number.isInteger(ticketId)) {
                await db.execute("DELETE FROM tickets WHERE ticket_id = ?", [ticketId]);
            }
        }
    });
});
