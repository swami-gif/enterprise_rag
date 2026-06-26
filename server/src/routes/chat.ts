import { Router } from "express";
import { z } from "zod";
import { prisma } from "../config/prisma.js";
import { authenticate } from "../middleware/auth.js";
import { asyncHandler } from "../utils/errors.js";
import { answerQuestion } from "../services/chatService.js";

const router = Router();
router.use(authenticate);

router.post(
  "/",
  asyncHandler(async (req, res) => {
    const { question } = z.object({ question: z.string().min(2).max(2000) }).parse(req.body);
    const result = await answerQuestion(req.user!.id, question);
    res.json(result);
  })
);

router.post(
  "/history",
  asyncHandler(async (req, res) => {
    const body = z.object({ limit: z.number().min(1).max(100).default(25).optional() }).parse(req.body);
    const history = await prisma.chatHistory.findMany({
      where: req.user!.role === "ADMIN" ? {} : { userId: req.user!.id },
      orderBy: { createdAt: "desc" },
      take: body.limit ?? 25
    });
    res.json({ history });
  })
);

export default router;
