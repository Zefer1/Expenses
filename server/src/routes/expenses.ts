import express from "express";
import { getExpenses, createExpense, updateExpense } from "../controllers/expenseController.ts";

const router = express.Router();

router.get("/", getExpenses);
router.post("/", createExpense);
router.put("/:id", updateExpense);

export default router;