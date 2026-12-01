import pool from "../db.ts";
import type { Request, Response } from "express";

export async function getExpenses(req:Request, res: Response) {
    const text = 'SELECT * FROM expenses ORDER BY date';

    try {
        const result = await pool.query(text);
        res.json(result.rows);
    } catch (error) {
        console.error("Data could not be loaded...", error);
        res.status(500).json({error: "Não foi possível carregar as categorias."});
    }
}