import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { Router } from "express";
import { z } from "zod";
import { prisma } from "../config/prisma.js";
import { env } from "../config/env.js";
import { authenticate, hashToken, signToken } from "../middleware/auth.js";
import { AppError, asyncHandler } from "../utils/errors.js";

const router = Router();

const registerSchema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  password: z.string().min(8)
});

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1)
});

function sessionExpiry(token: string) {
  const decoded = jwt.decode(token) as { exp?: number } | null;
  return decoded?.exp ? new Date(decoded.exp * 1000) : new Date(Date.now() + 8 * 60 * 60 * 1000);
}

router.post(
  "/register",
  asyncHandler(async (req, res) => {
    const data = registerSchema.parse(req.body);
    const existing = await prisma.user.findUnique({ where: { email: data.email } });
    if (existing) throw new AppError(409, "Email is already registered");

    const user = await prisma.user.create({
      data: {
        name: data.name,
        email: data.email,
        password: await bcrypt.hash(data.password, 12),
        role: "USER"
      },
      select: { id: true, name: true, email: true, role: true }
    });

    const token = signToken(user);
    await prisma.session.create({
      data: {
        userId: user.id,
        tokenHash: hashToken(token),
        expiresAt: sessionExpiry(token)
      }
    });

    res.status(201).json({ token, user });
  })
);

router.post(
  "/login",
  asyncHandler(async (req, res) => {
    const data = loginSchema.parse(req.body);
    const user = await prisma.user.findUnique({ where: { email: data.email } });

    if (!user || !(await bcrypt.compare(data.password, user.password))) {
      throw new AppError(401, "Invalid credentials");
    }

    const safeUser = { id: user.id, name: user.name, email: user.email, role: user.role };
    const token = signToken(safeUser);
    await prisma.session.create({
      data: {
        userId: user.id,
        tokenHash: hashToken(token),
        expiresAt: sessionExpiry(token)
      }
    });

    res.json({ token, user: safeUser });
  })
);

router.post(
  "/logout",
  authenticate,
  asyncHandler(async (req, res) => {
    if (req.token) {
      await prisma.session.updateMany({
        where: { tokenHash: hashToken(req.token), revokedAt: null },
        data: { revokedAt: new Date() }
      });
    }
    res.json({ message: "Logged out" });
  })
);

router.get(
  "/me",
  authenticate,
  asyncHandler(async (req, res) => {
    res.json({ user: req.user, sessionTtl: env.JWT_EXPIRES_IN });
  })
);

export default router;
