import express from "express";
import { getSummary } from "../controllers/summaryController.ts";

const router = express.Router();

router.get("/", getSummary);

export default router;
