//run with "npm test"

import { after, describe, it } from "node:test";
import assert from "node:assert";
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
    it("GET /api/tickets should reject requests without a token", async () => {
        const response = await request(app).get("/api/tickets");

        assert.strictEqual(response.status, 401);
    });
    it("GET /api/tickets should allow requests with a valid token", async () => {
        const loginResponse = await request(app)
            .post("/api/auth/login")
            .send({
                email: "test@example.com",
                password: "TestPassword123"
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
                email: "test@example.com",
                password: "TestPassword123"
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
});
