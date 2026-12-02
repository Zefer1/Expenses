import pool from "../db.ts";
import type { Request, Response } from "express";

const HEX_COLOR_REGEX = /^#[0-9A-Fa-f]{6}$/;

const NAME_MAX_LENGTH = 50;

export async function getCategories(req: Request, res: Response) {
  const text = "SELECT * FROM categories ORDER BY name";

  try {
    const result = await pool.query(text, []);
    res.json(result.rows);
  } catch (error) {
    console.error("Data could not be loaded...", error);
    res.status(500).json({ error: "Could not load categories." });
  }
}

export async function createCategory(req: Request, res: Response) {
  const { name, color } = req.body;

  if (!name || !color) {
    return res.status(400).json({ error: "Name and color are required." });
  }

  if (typeof name !== "string") {
    return res.status(400).json({ error: "Name must be a string." });
  }

  const trimmedName = name.trim();

  if (!trimmedName) {
    return res.status(400).json({ error: "Name and color are required." });
  }

  if (trimmedName.length > NAME_MAX_LENGTH) {
    return res
      .status(400)
      .json({
        error: `Name must be at most ${NAME_MAX_LENGTH} characters.`,
      });
  }

  if (typeof color !== "string" || !HEX_COLOR_REGEX.test(color)) {
    return res
      .status(400)
      .json({ error: "Color must be in #RRGGBB format." });
  }

  try {
    const text =
      "INSERT INTO categories (name, color) VALUES($1, $2) RETURNING *";
    const values = [trimmedName, color];
    const result = await pool.query(text, values);
    const newCategory = result.rows[0];

    res.status(201).json(newCategory);
  } catch (error: any) {
    if (error.code === "23505") {
      return res
        .status(409)
        .json({ error: "A category with this name already exists." });
    }

    console.error("Data could not be loaded...", error);
    res.status(500).json({ error: "Could not create category." });
  }
}

export async function deleteCategory(req: Request, res: Response) {
  const { id } = req.params;

  try {
    const text = "DELETE from CATEGORIES where id = $1 RETURNING *";
    const values = [id];
    const result = await pool.query(text, values);
    if (result.rowCount === 0) return res.status(404).json({ error: "Category not found." })
    res.status(200).json(result.rows[0])
  } catch (error: any) {
    if (error.code === '22P02') {
      return res.status(400).json({ error: "Invalid category id." });
    }

    if (error.code === '23001' || error.code === '23503') {
      return res.status(409).json({ error: "Category has expenses and cannot be deleted." });
    }

    console.error("Category could not be deleted...", error);
    res.status(500).json({ error: "Could not delete category." });
  }
}