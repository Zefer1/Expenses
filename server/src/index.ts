import pool from "./db.ts";
import express, { type Express, type Request, type Response } from "express";
import CategoriesRouter from './routes/categories.ts';
import ExpensesRouter from './routes/expenses.ts'
import SummaryRouter from './routes/summary.ts';

const app: Express = express();
const port = Number(process.env.PORT) || 3000;

app.get("/health", async (req: Request, res: Response) => {
    try {
        await pool.query("SELECT 1");
        res.json({ status: "ok", db: "up" });
    } catch (err) {
        console.error("Health check failed:", err);
        res.status(500).json({ status: "error", db: "down" });
    }
});

app.use(express.json());

app.use('/api/categories', CategoriesRouter);
app.use('/api/expenses', ExpensesRouter);
app.use('/api/summary', SummaryRouter);

app.listen(port, () => {
    console.log(`Example app listening on port ${port}`);
});