import path from "node:path";
import { Router } from "express";
import { z } from "zod";
import { prisma } from "../config/prisma.js";
import { authenticate } from "../middleware/auth.js";
import { upload } from "../middleware/upload.js";
import { AppError, asyncHandler } from "../utils/errors.js";
import { createDocumentRecords, deleteDocument, processDocument } from "../services/documentService.js";

const router = Router();
router.use(authenticate);

const listSchema = z.object({
  type: z.enum(["PDF", "DOCX", "TXT"]).optional(),
  status: z.enum(["UPLOADED", "PROCESSING", "INDEXED", "FAILED"]).optional(),
  search: z.string().optional(),
  page: z.coerce.number().min(1).default(1),
  pageSize: z.coerce.number().min(1).max(100).default(20)
});

router.post(
  "/upload",
  upload.array("files", 10),
  asyncHandler(async (req, res) => {
    const files = (req.files ?? []) as Express.Multer.File[];
    const documents = await createDocumentRecords(files, req.user!.id);
    res.status(201).json({ documents });
  })
);

router.get(
  "/",
  asyncHandler(async (req, res) => {
    const query = listSchema.parse(req.query);
    const where = {
      ...(query.type ? { type: query.type } : {}),
      ...(query.status ? { status: query.status } : {}),
      ...(query.search ? { name: { contains: query.search } } : {})
    };

    const [documents, total] = await Promise.all([
      prisma.document.findMany({
        where,
        include: {
          uploadedBy: { select: { id: true, name: true, email: true } },
          _count: { select: { chunks: true } }
        },
        orderBy: { uploadDate: "desc" },
        skip: (query.page - 1) * query.pageSize,
        take: query.pageSize
      }),
      prisma.document.count({ where })
    ]);

    res.json({ documents, total, page: query.page, pageSize: query.pageSize });
  })
);

router.post(
  "/reindex",
  asyncHandler(async (req, res) => {
    const { documentId } = z.object({ documentId: z.string().min(1) }).parse(req.body);
    const document = await prisma.document.findUnique({ where: { id: documentId } });
    if (!document) throw new AppError(404, "Document not found");
    if (req.user!.role !== "ADMIN" && document.uploadedById !== req.user!.id) throw new AppError(403, "Access denied");

    const updated = await processDocument(documentId);
    res.json({ document: updated });
  })
);

router.get(
  "/:id/download",
  asyncHandler(async (req, res) => {
    const id = String(req.params.id);
    const document = await prisma.document.findUnique({ where: { id } });
    if (!document) throw new AppError(404, "Document not found");
    if (req.user!.role !== "ADMIN" && document.uploadedById !== req.user!.id) throw new AppError(403, "Access denied");

    res.download(path.resolve(document.storagePath), document.originalName);
  })
);

router.get(
  "/:id",
  asyncHandler(async (req, res) => {
    const id = String(req.params.id);
    const document = await prisma.document.findUnique({
      where: { id },
      include: {
        uploadedBy: { select: { id: true, name: true, email: true } },
        chunks: { orderBy: { chunkIndex: "asc" } }
      }
    });

    if (!document) throw new AppError(404, "Document not found");
    if (req.user!.role !== "ADMIN" && document.uploadedById !== req.user!.id) throw new AppError(403, "Access denied");

    res.json({ document });
  })
);

router.delete(
  "/:id",
  asyncHandler(async (req, res) => {
    await deleteDocument(String(req.params.id), req.user!.id, req.user!.role === "ADMIN");
    res.status(204).send();
  })
);

export default router;
