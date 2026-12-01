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
    res.status(500).json({ error: "Não foi possível carregar as categorias." });
  }
}

export async function createCategory(req: Request, res: Response) {
  const { name, color } = req.body;

  if (!name || !color) {
    return res.status(400).json({ error: "Nome e cor são obrigatórios." });
  }

  if (typeof name !== "string") {
    return res.status(400).json({ error: "O nome deve ser texto." });
  }

  const trimmedName = name.trim();

  if (!trimmedName) {
    return res.status(400).json({ error: "Nome e cor são obrigatórios." });
  }

  if (trimmedName.length > NAME_MAX_LENGTH) {
    return res
      .status(400)
      .json({
        error: `O nome deve ter no máximo ${NAME_MAX_LENGTH} caracteres.`,
      });
  }

  if (typeof color !== "string" || !HEX_COLOR_REGEX.test(color)) {
    return res
      .status(400)
      .json({ error: "A cor deve estar no formato #RRGGBB." });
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
        .json({ error: "Já existe uma categoria com este nome." });
    }

    console.error("Data could not be loaded...", error);
    res.status(500).json({ error: "Não foi possível criar a categoria." });
  }
}

export async function deleteCategory(req: Request, res: Response) {
  const { id } = req.params;

  try {
    const text = "DELETE from CATEGORIES where id = $1 RETURNING *";
    const values = [id];
    const result = await pool.query(text, values);
    if (result.rowCount === 0) return res.status(404).json({ error: "Non existent id in current database." })
    res.status(200).json(result.rows[0])
  } catch (error: any) {
    if (error.code === '22P02') {
      return res.status(400).json({ error: "invalid category id" });
    }
  }
}