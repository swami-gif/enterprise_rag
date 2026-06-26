import type { DocumentChunk, FileType } from "@prisma/client";
import { prisma } from "../config/prisma.js";
import { cosineSimilarity, keywordScore } from "../utils/text.js";
import { createEmbedding } from "./geminiService.js";

export type SearchOptions = {
  query: string;
  searchType?: "semantic" | "keyword";
  fileType?: FileType;
  startDate?: string;
  endDate?: string;
  limit?: number;
};

type ChunkWithDocument = DocumentChunk & {
  document: {
    id: string;
    name: string;
    type: FileType;
    uploadDate: Date;
  };
};

function vectorFromJson(value: unknown) {
  if (typeof value === "string") {
    try {
      const parsed = JSON.parse(value) as unknown;
      return Array.isArray(parsed) ? parsed.filter((item): item is number => typeof item === "number") : [];
    } catch {
      return [];
    }
  }
  return Array.isArray(value) ? value.filter((item): item is number => typeof item === "number") : [];
}

export async function searchKnowledge(options: SearchOptions) {
  const limit = options.limit ?? 5;
  const chunks = await prisma.documentChunk.findMany({
    where: {
      document: {
        status: "INDEXED",
        ...(options.fileType ? { type: options.fileType } : {}),
        ...(options.startDate || options.endDate
          ? {
              uploadDate: {
                ...(options.startDate ? { gte: new Date(options.startDate) } : {}),
                ...(options.endDate ? { lte: new Date(options.endDate) } : {})
              }
            }
          : {})
      }
    },
    include: { document: { select: { id: true, name: true, type: true, uploadDate: true } } },
    take: 2000,
    orderBy: { createdAt: "desc" }
  });

  const queryEmbedding = options.searchType === "keyword" ? [] : await createEmbedding(options.query);

  return (chunks as ChunkWithDocument[])
    .map((chunk) => {
      const semantic =
        options.searchType === "keyword" ? 0 : cosineSimilarity(queryEmbedding, vectorFromJson(chunk.embeddingVector));
      const keyword = keywordScore(options.query, chunk.chunkText);
      const score = options.searchType === "keyword" ? keyword : semantic * 0.8 + keyword * 0.2;

      return {
        chunkId: chunk.id,
        documentId: chunk.document.id,
        documentName: chunk.document.name,
        fileType: chunk.document.type,
        uploadDate: chunk.document.uploadDate,
        chunkText: chunk.chunkText,
        chunkIndex: chunk.chunkIndex,
        similarityScore: Number(score.toFixed(4))
      };
    })
    .filter((result) => result.similarityScore > 0)
    .sort((a, b) => b.similarityScore - a.similarityScore)
    .slice(0, limit);
}
