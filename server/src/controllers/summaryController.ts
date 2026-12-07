import pool from "../db.ts";
import type { Request, Response } from "express";

export async function getSummary(req: Request, res: Response) {
  const totalText = "SELECT COALESCE(SUM(amount), 0) AS total FROM expenses";

  const byCategoryText = `
    SELECT c.id, c.name, c.color, COALESCE(SUM(e.amount), 0) AS total
    FROM categories c
    INNER JOIN expenses e ON e.category_id = c.id
    GROUP BY c.id
    ORDER BY total DESC, c.name`;

  try {
    const [totalResult, byCategoryResult] = await Promise.all([
      pool.query(totalText),
      pool.query(byCategoryText),
    ]);

    res.json({
      total: totalResult.rows[0].total,
      byCategory: byCategoryResult.rows,
    });
  } catch (error: any) {
    console.error("Data could not be loaded...", error.code);
    res.status(500).json({ error: "Could not load summary." });
  }
}
