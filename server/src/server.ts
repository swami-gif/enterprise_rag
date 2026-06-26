import fs from "node:fs";
import compression from "compression";
import cors from "cors";
import express from "express";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import { env } from "./config/env.js";
import { prisma } from "./config/prisma.js";
import authRoutes from "./routes/auth.js";
import documentRoutes from "./routes/documents.js";
import searchRoutes from "./routes/search.js";
import chatRoutes from "./routes/chat.js";
import analyticsRoutes from "./routes/analytics.js";
import { errorHandler, notFound } from "./utils/errors.js";

fs.mkdirSync(env.UPLOAD_DIR, { recursive: true });

const app = express();

app.use(helmet());
app.use(compression());
app.use(cors({ origin: env.CLIENT_ORIGIN, credentials: true }));
app.use(express.json({ limit: "2mb" }));
app.use(
  rateLimit({
    windowMs: 60 * 1000,
    limit: 180,
    standardHeaders: true,
    legacyHeaders: false
  })
);

app.get("/health", (_req, res) => {
  res.json({ status: "ok", service: "enterprise-knowledge-assistant" });
});

app.use("/auth", authRoutes);
app.use("/documents", documentRoutes);
app.use("/search", searchRoutes);
app.use("/chat", chatRoutes);
app.use("/analytics", analyticsRoutes);
app.use(notFound);
app.use(errorHandler);

const server = app.listen(env.PORT, () => {
  console.log(`API listening on http://localhost:${env.PORT}`);
});

process.on("SIGTERM", async () => {
  server.close(async () => {
    await prisma.$disconnect();
    process.exit(0);
  });
});
