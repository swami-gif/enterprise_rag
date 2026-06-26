import crypto from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import mammoth from "mammoth";
import pdfParse from "pdf-parse";
import type { Document, FileType } from "@prisma/client";
import { prisma } from "../config/prisma.js";
import { AppError } from "../utils/errors.js";
import { chunkText, cleanText, tokenEstimate } from "../utils/text.js";
import { createEmbedding } from "./geminiService.js";
import { deleteDocumentFromChroma, upsertChunksInChroma } from "./chromaService.js";

type UploadedFile = Express.Multer.File;

function fileTypeFromMime(mimeType: string): FileType {
  if (mimeType === "application/pdf") return "PDF";
  if (mimeType === "application/vnd.openxmlformats-officedocument.wordprocessingml.document") return "DOCX";
  if (mimeType === "text/plain") return "TXT";
  throw new AppError(400, "Unsupported file type");
}

async function checksumFile(filePath: string) {
  const buffer = await fs.readFile(filePath);
  return crypto.createHash("sha256").update(buffer).digest("hex");
}

async function extractText(document: Pick<Document, "type" | "storagePath">) {
  if (document.type === "PDF") {
    const buffer = await fs.readFile(document.storagePath);
    const parsed = await pdfParse(buffer);
    return parsed.text;
  }

  if (document.type === "DOCX") {
    const result = await mammoth.extractRawText({ path: document.storagePath });
    return result.value;
  }

  return fs.readFile(document.storagePath, "utf8");
}

export async function createDocumentRecords(files: UploadedFile[], userId: string) {
  if (!files.length) throw new AppError(400, "No files uploaded");

  const created: Document[] = [];

  for (const file of files) {
    const checksum = await checksumFile(file.path);
    const duplicate = await prisma.document.findUnique({
      where: { uploadedById_checksum: { uploadedById: userId, checksum } }
    });

    if (duplicate) {
      await fs.unlink(file.path).catch(() => undefined);
      throw new AppError(409, `Duplicate document detected: ${file.originalname}`);
    }

    const document = await prisma.document.create({
      data: {
        name: path.basename(file.originalname),
        originalName: file.originalname,
        type: fileTypeFromMime(file.mimetype),
        mimeType: file.mimetype,
        size: file.size,
        storagePath: file.path,
        uploadedById: userId,
        checksum,
        status: "PROCESSING"
      }
    });

    created.push(document);
  }

  for (const document of created) {
    await processDocument(document.id).catch((error) => {
      console.error(`Document processing failed for ${document.id}`, error);
    });
  }

  return prisma.document.findMany({
    where: { id: { in: created.map((document) => document.id) } },
    include: {
      uploadedBy: { select: { id: true, name: true, email: true } },
      _count: { select: { chunks: true } }
    }
  });
}

export async function processDocument(documentId: string) {
  const started = Date.now();
  const document = await prisma.document.findUnique({ where: { id: documentId } });

  if (!document) throw new AppError(404, "Document not found");

  try {
    await prisma.document.update({ where: { id: documentId }, data: { status: "PROCESSING", errorMessage: null } });
    await prisma.documentChunk.deleteMany({ where: { documentId } });
    await deleteDocumentFromChroma(documentId);

    const extracted = cleanText(await extractText(document));

    if (!extracted) {
      throw new AppError(422, "No readable text could be extracted from this document");
    }

    const chunks = chunkText(extracted, 1000, 200);
    const createdChunks = [];

    for (let index = 0; index < chunks.length; index += 1) {
      const chunkTextValue = chunks[index];
      const embedding = await createEmbedding(chunkTextValue);
      const chunk = await prisma.documentChunk.create({
        data: {
          documentId,
          chunkIndex: index,
          chunkText: chunkTextValue,
          embeddingId: `${documentId}-${index}`,
          embeddingVector: JSON.stringify(embedding),
          tokenCount: tokenEstimate(chunkTextValue)
        }
      });
      createdChunks.push({ id: chunk.id, text: chunkTextValue, embedding, metadata: { documentId, chunkIndex: index } });
    }

    await upsertChunksInChroma(createdChunks);

    return prisma.document.update({
      where: { id: documentId },
      data: {
        status: "INDEXED",
        extractedText: extracted,
        processingTime: Date.now() - started
      },
      include: { chunks: true, uploadedBy: { select: { id: true, name: true, email: true } } }
    });
  } catch (error) {
    const message = error instanceof Error ? error.stack ?? error.message : "Document processing failed";
    await prisma.document.update({
      where: { id: documentId },
      data: { status: "FAILED", errorMessage: message, processingTime: Date.now() - started }
    });
    throw error;
  }
}

export async function deleteDocument(documentId: string, userId: string, isAdmin: boolean) {
  const document = await prisma.document.findUnique({ where: { id: documentId } });
  if (!document) throw new AppError(404, "Document not found");
  if (!isAdmin && document.uploadedById !== userId) throw new AppError(403, "Access denied");

  await deleteDocumentFromChroma(documentId);
  await prisma.document.delete({ where: { id: documentId } });
  await fs.unlink(document.storagePath).catch(() => undefined);
}
