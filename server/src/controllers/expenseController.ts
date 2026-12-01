import pool from "../db.ts";
import type { Request, Response } from "express";

export async function getExpenses(req: Request, res: Response) {
    const text = 'SELECT * FROM expenses ORDER BY date';

    try {
        const result = await pool.query(text);
        res.json(result.rows);
    } catch (error) {
        console.error("Data could not be loaded...", error);
        res.status(500).json({ error: "Não foi possível carregar as categorias." });
    }
}

export async function createExpense(req: Request, res: Response) {
    const { description, amount, date, category_id } = req.body;

    if (!description || !amount || !date || !category_id) {
        return res.status(400).json({ error: "Todos os campos são obrigatorios" });
    }

    if (typeof description !== "string") {
        return res.status(400).json({ error: "A descrição deve ser texto." });
    }

    try {
        const text = "INSERT INTO expenses (description, amount, date, category_id) VALUES($1, $2, $3, $4) RETURNING *";
        const values = [description, amount, date, category_id];
        const result = await pool.query(text, values);
        const newExpense = result.rows[0];

        res.status(201).json(newExpense)
    } catch (error: any) {
        if (error.code === "23505") {
            return res
                .status(409)
                .json({ error: "Já existe uma categoria com este nome." });
        }
        console.error("Data could not be loaded...", error);
        res.status(500).json({ error: "Não foi possível criar a categoria." });
    }
}