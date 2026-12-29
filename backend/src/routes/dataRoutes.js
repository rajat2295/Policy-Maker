import express from "express";
import {
  getSource,
  getSurveySummary,
} from "../controllers/dataController.js";
import { requireAuth } from "../middleware/requireAuth.js";

const router = express.Router();

// Everything here needs a login.
router.use(requireAuth);
router.post("/survey", getSurveySummary);
router.get("/:source", getSource);

export default router;
