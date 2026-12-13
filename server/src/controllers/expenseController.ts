import pool from "../db.ts";
import type { Request, Response } from "express";

const DESCRIPTION_MAX_LENGTH = 50;
const AMOUNT_REGEX = /^(?!0+(?:\.0{1,2})?$)\d{1,8}(?:\.\d{1,2})?$/;
const DATE_REGEX = /^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/;


// Makes %, _ and \ match themselves inside LIKE/ILIKE (e.g. "50%" -> "50\%").
function escapeLike(value: string) {
    return value.replace(/[\\%_]/g, "\\$&");
}

export async function getExpenses(req: Request, res: Response) {
    const { categoryId, search } = req.query;

    let text = 'SELECT * FROM expenses';
    const conditions: string[] = [];
    const values: (number | string)[] = [];

    if (categoryId !== undefined && categoryId !== "") {
        if (typeof categoryId !== "string" || !/^\d+$/.test(categoryId)) {
            return res.status(400).json({ error: "categoryId must be a positive integer." });
        }

        const id = Number(categoryId);

        if (id < 1 || id > 2147483647) {
            return res.status(400).json({ error: "categoryId must be a number from 1 to 2147483647." });
        }

        values.push(id);
        conditions.push(`category_id = $${values.length}`);
    }

    if (search !== undefined) {
        if (typeof search !== "string" || search.trim().length > DESCRIPTION_MAX_LENGTH) {
            return res.status(400).json({ error: `search must be a string of at most ${DESCRIPTION_MAX_LENGTH} characters.` });
        }

        const trimmedSearch = search.trim();

        if (trimmedSearch !== "") {
            values.push(`%${escapeLike(trimmedSearch)}%`);
            conditions.push(`description ILIKE $${values.length}`);
        }
    }

    if (conditions.length > 0) {
        text += ' WHERE ' + conditions.join(' AND ');
    }

    text += ' ORDER BY date DESC, id DESC';

    try {
        const result = await pool.query(text, values);
        res.json(result.rows);
    } catch (error) {
        console.error("Data could not be loaded...", error);
        res.status(500).json({ error: "Could not load expenses." });
    }
}

export async function createExpense(req: Request, res: Response) {
    const { description, amount, date, category_id } = req.body;
    const trimemdAmount = String(amount).trim();
    const trimmedDate = String(date).trim();

    if (description === null || description === undefined || typeof description !== "string") {
        return res.status(400).json({ error: "Description is required and cannot be null or undefined." });
    }

    const trimmedDescription = description.trim();

    if (trimmedDescription === "") {
        return res.status(400).json({ error: "Description cannot be an empty string." });
    }

    if (trimmedDescription.length > DESCRIPTION_MAX_LENGTH) {
        return res
            .status(400)
            .json({
                error: `Description must be at most ${DESCRIPTION_MAX_LENGTH} characters.`,
            });
    }

    if (amount === null || amount === undefined || trimemdAmount === "") {
        return res.status(400).json({
            error: "Amount is required and cannot be null or undefined.",
        });
    }

    if (
        (typeof amount !== "number" && typeof amount !== "string") ||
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

    if (typeof category_id !== "number" || category_id < 1 || category_id > 2147483647) {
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
        } else if (error.code === '22P02') {
            return res.status(400).json({ error: "Invalid expense id." });
        }

        console.error("Data could not be loaded...", error);
        res.status(500).json({ error: "Could not create expense." });
    }
}

export async function updateExpense(req: Request, res: Response) {
    const { id } = req.params;
    const { description, amount, date, category_id } = req.body;
    const trimemdAmount = String(amount).trim();
    const trimmedDate = String(date).trim();

    if (description === null || description === undefined || typeof description !== "string") {
        return res.status(400).json({ error: "Description is required and cannot be null or undefined." });
    }

    const trimmedDescription = description.trim();

    if (trimmedDescription === "") {
        return res.status(400).json({ error: "Description cannot be an empty string." });
    }

    if (trimmedDescription.length > DESCRIPTION_MAX_LENGTH) {
        return res
            .status(400)
            .json({
                error: `Description must be at most ${DESCRIPTION_MAX_LENGTH} characters.`,
            });
    }

    if (amount === null || amount === undefined || trimemdAmount === "") {
        return res.status(400).json({
            error: "Amount is required and cannot be null or undefined.",
        });
    }

    if (
        (typeof amount !== "number" && typeof amount !== "string") ||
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

    if (typeof category_id !== "number" || category_id < 1 || category_id > 2147483647) {
        return res.status(400).json({ error: "category_id data type has to be number from 1 to 2147483647" })
    }

    try {
        const currentText = 'SELECT description FROM expenses WHERE id = $1';
        const currentResult = await pool.query(currentText, [id]);
        if (currentResult.rowCount === 0) return res.status(404).json({ error: "Expense not found" });

        const text = 'UPDATE expenses SET description = $1, amount = $2, date = $3, category_id = $4 WHERE id = $5 RETURNING *';
        const values = [description, amount, date, category_id, id];
        const result = await pool.query(text, values);
        const updatedExpense = result.rows[0];
        res.json(updatedExpense);

    } catch (error: any) {
        console.error(error.code)
        if (error.code === "23503") {
            return res.status(400).json({ error: "Category does not exist." });
        } else if (error.code === '22P02') {
            return res.status(400).json({ error: "Invalid expense id." });
        }
        res.status(500).json({ error: "Could not update expense." });
    }
}

export async function deleteExpense(req: Request, res: Response) {
    const { id } = req.params;

    try {
        const text = 'DELETE FROM expenses WHERE id = $1 RETURNING *'
        const values = [id];
        const result = await pool.query(text, values);
        if (result.rowCount === 0) return res.status(404).json({ error: "Expense not found." })
        res.status(200).json(result.rows[0])
    } catch (error: any) {
        if (error.code === '22P02') {
            return res.status(400).json({ error: "Invalid expense id." });
        }
        res.status(500).json({ error: "Could not delete expense." });
    }
}