import express, { type Express, type Request, type Response } from "express";
import pool from "./db.js";

const app: Express = express();
const port = Number(process.env.PORT) || 3000;

app.get("/", (req: Request, res: Response) => {
    res.send("Hello World!");
});

app.get("/health", async (req: Request, res: Response) => {
    try {
        await pool.query("SELECT 1");
        res.json({ status: "ok", db: "up" });
    } catch (err) {
        console.error("Health check failed:", err);
        res.status(500).json({ status: "error", db: "down" });
    }
});

app.listen(port, () => {
    console.log(`Example app listening on port ${port}`);
});
