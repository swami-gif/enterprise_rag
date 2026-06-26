import crypto from "node:crypto";
import type { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";
import type { Role, User } from "@prisma/client";
import { env } from "../config/env.js";
import { prisma } from "../config/prisma.js";
import { AppError } from "../utils/errors.js";

export type AuthUser = Pick<User, "id" | "name" | "email" | "role">;

declare global {
  namespace Express {
    interface Request {
      user?: AuthUser;
      token?: string;
    }
  }
}

export function signToken(user: AuthUser) {
  const options: jwt.SignOptions = {
    expiresIn: env.JWT_EXPIRES_IN as jwt.SignOptions["expiresIn"]
  };
  return jwt.sign({ sub: user.id, role: user.role }, env.JWT_SECRET as jwt.Secret, options);
}

export function hashToken(token: string) {
  return crypto.createHash("sha256").update(token).digest("hex");
}

export async function authenticate(req: Request, _res: Response, next: NextFunction) {
  const header = req.headers.authorization;
  const token = header?.startsWith("Bearer ") ? header.slice(7) : undefined;

  if (!token) {
    return next(new AppError(401, "Authentication required"));
  }

  try {
    const payload = jwt.verify(token, env.JWT_SECRET) as { sub: string };
    const tokenHash = hashToken(token);

    const [user, session] = await Promise.all([
      prisma.user.findUnique({
        where: { id: payload.sub },
        select: { id: true, name: true, email: true, role: true }
      }),
      prisma.session.findFirst({
        where: {
          tokenHash,
          revokedAt: null,
          expiresAt: { gt: new Date() }
        }
      })
    ]);

    if (!user || !session) {
      return next(new AppError(401, "Invalid or expired session"));
    }

    req.user = user;
    req.token = token;
    return next();
  } catch {
    return next(new AppError(401, "Invalid or expired token"));
  }
}

export function authorize(...roles: Role[]) {
  return (req: Request, _res: Response, next: NextFunction) => {
    if (!req.user) return next(new AppError(401, "Authentication required"));
    if (!roles.includes(req.user.role)) return next(new AppError(403, "Access denied"));
    return next();
  };
}
