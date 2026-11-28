
import express from "express";
import cors from "cors";
import { db } from "./config/database.js";
import authRoutes from "./routes/authRoutes.js";
import ticketRoutes from "./routes/ticketRoutes.js";


const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());
app.use("/api/auth", authRoutes);
app.use("/api/tickets", ticketRoutes);

// Test route
app.get("/", (req, res) => {
  res.send("Computer Repair Shop API is running!");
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
app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
