import { Router } from "express";
import { z } from "zod";
import { authenticate } from "../middleware/auth.js";
import { asyncHandler } from "../utils/errors.js";
import { searchKnowledge } from "../services/searchService.js";

const router = Router();
router.use(authenticate);

const searchSchema = z.object({
  query: z.string().min(2),
  searchType: z.enum(["semantic", "keyword"]).default("semantic"),
  fileType: z.enum(["PDF", "DOCX", "TXT"]).optional(),
  startDate: z.string().optional(),
  endDate: z.string().optional(),
  limit: z.number().min(1).max(20).default(10)
});

router.post(
  "/",
  asyncHandler(async (req, res) => {
    const payload = searchSchema.parse(req.body);
    const results = await searchKnowledge(payload);
    res.json({ results });
  })
);

export default router;
