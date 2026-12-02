import { error } from "node:console";
import pool from "../db.ts";
import type { Request, Response } from "express";

const DESCRIPTION_MAX_LENGTH = 50;
const AMOUNT_REGEX = /^(?!0+(?:\.0{1,2})?$)\d{1,8}(?:\.\d{1,2})?$/;
const DATE_REGEX = /^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/;


export async function getExpenses(req: Request, res: Response) {
    const text = 'SELECT * FROM expenses ORDER BY date';

    try {
        const result = await pool.query(text);
        res.json(result.rows);
    } catch (error) {
        console.error("Data could not be loaded...", error);
        res.status(500).json({ error: "Could not load expenses." });
    }
}

export async function createExpense(req: Request, res: Response) {
    const { description, amount, date, category_id } = req.body;
    const trimemdAmount = String(amount).trim();
    const trimmedDescription = description.trim();
    const trimmedDate = String(date).trim();

    if (typeof trimmedDescription !== "string") {
        return res.status(400).json({ error: "Description must be a string." });
    }

    if (trimmedDescription === null || trimmedDescription === undefined || trimmedDescription === "") {
        return res.status(400).json({ error: "Description is required and cannot be null." });
    }

    if (trimmedDescription.length > DESCRIPTION_MAX_LENGTH) {
        return res
            .status(400)
            .json({
                error: `Description must be at most ${DESCRIPTION_MAX_LENGTH} characters.`,
            });
    }

    if (trimemdAmount === null || trimemdAmount === undefined || trimemdAmount === "") {
        return res.status(400).json({
            error: "Amount is required and cannot be null.",
        });
    }

    if (
        (typeof trimemdAmount !== "number" && typeof trimemdAmount !== "string") ||
        !AMOUNT_REGEX.test(trimemdAmount)
    ) {
        return res.status(400).json({
            error: "Amount must be a positive number up to 99,999,999.99 with at most 2 decimal places.",
        });
    }

    if (date === null || date === undefined || trimmedDate === "") {
        return res.status(400).json({
            error: "Date is required and cannot be null."
        });
    }

    if (typeof date !== "string" || !DATE_REGEX.test(trimmedDate)) {
        return res.status(400).json({ error: "Date must follow the format YYY-MM-DD" });
    }

    if (typeof category_id !== "number" || category_id < 1 || category_id >= 2147483647) {
        return res.status(400).json({ error: "category_id data type has to be number from 1 to 2147483647" })
    }

    try {
        const text = "INSERT INTO expenses (description, amount, date, category_id) VALUES($1, $2, $3, $4) RETURNING *";
        const values = [description, amount, date, category_id];
        const result = await pool.query(text, values);
        const newExpense = result.rows[0];

        res.status(201).json(newExpense)
    } catch (error: any) {

        if (error.code === "23503") {
            return res.status(400).json({ error: "Category does not exist." });
        }
        console.error("Data could not be loaded...", error);
        res.status(500).json({ error: "Could not create expense." });
    }
}