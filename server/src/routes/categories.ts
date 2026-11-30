import express from "express";
import { getCategories } from "../controllers/categoryController.ts";

const router = express.Router();

router.get("/", getCategories);

export default router;
