import { Router } from "express";
import { authenticate } from "../middleware/auth.js";
import { asyncHandler } from "../utils/errors.js";
import { getDashboardAnalytics, getEvaluationReport } from "../services/analyticsService.js";

const router = Router();
router.use(authenticate);

router.get(
  "/dashboard",
  asyncHandler(async (_req, res) => {
    res.json(await getDashboardAnalytics());
  })
);

router.get(
  "/reports",
  asyncHandler(async (_req, res) => {
    res.json(await getEvaluationReport());
  })
);

export default router;
