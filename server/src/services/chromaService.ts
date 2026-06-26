import { env } from "../config/env.js";

type ChunkPayload = {
  id: string;
  text: string;
  embedding: number[];
  metadata: Record<string, string | number>;
};

async function getCollection() {
  if (!env.CHROMA_URL) return null;

  try {
    const mod = await import("chromadb");
    const client = new mod.ChromaClient({ path: env.CHROMA_URL });
    return await client.getOrCreateCollection({ name: env.CHROMA_COLLECTION });
  } catch (error) {
    console.warn("ChromaDB unavailable; using MySQL retrieval fallback.", error);
    return null;
  }
}

export async function upsertChunksInChroma(chunks: ChunkPayload[]) {
  try {
    const collection = await getCollection();
    if (!collection || chunks.length === 0) return;

    await collection.upsert({
      ids: chunks.map((chunk) => chunk.id),
      embeddings: chunks.map((chunk) => chunk.embedding),
      documents: chunks.map((chunk) => chunk.text),
      metadatas: chunks.map((chunk) => chunk.metadata)
    });
  } catch (error) {
    console.warn("ChromaDB upsert skipped; MySQL retrieval fallback remains available.", error);
  }
}

export async function deleteDocumentFromChroma(documentId: string) {
  try {
    const collection = await getCollection();
    if (!collection) return;

    await collection.delete({ where: { documentId } });
  } catch (error) {
    console.warn("ChromaDB delete skipped; MySQL records remain authoritative.", error);
  }
}
