
import express from "express";
import cors from "cors";
import { db } from "./config/database.js";
import authRoutes from "./routes/authRoutes.js";
import ticketRoutes from "./routes/ticketRoutes.js";
import adminRoutes from "./routes/adminRoutes.js";
import technicianRoutes from "./routes/technicianRoutes.js";

const app = express();

app.use(cors());
app.use(express.json());

app.use("/api/auth", authRoutes);
app.use("/api/tickets", ticketRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/technician", technicianRoutes);

// Test route
app.get("/", (req, res) => {
    res.send("API is running!");
});

app.get("/api/db-test", async (req, res) => {
    try {
        const [result] = await db.query("SELECT 1 AS test");

        res.json({
            message: "Database connection successful!",
            result
        });
    } catch (error) {
        console.error("Database error:", error);

        res.status(500).json({
            message: "Database connection failed",
            error: String(error)
        });
    }
});

export default app;
