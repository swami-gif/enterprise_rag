import dotenv from "dotenv";
import { GoogleGenAI } from "@google/genai";

dotenv.config();

const API_KEY = process.env.GEMINI_API_KEY;

const ai = API_KEY
  ? new GoogleGenAI({ apiKey: API_KEY })
  : null;

export function hasGemini(): boolean {
  return !!API_KEY;
}

export async function createEmbedding(
  text: string
): Promise<number[]> {
  if (!ai) {
    throw new Error("GEMINI_API_KEY is missing");
  }

  const response = await ai.models.embedContent({
    model: "gemini-embedding-001",
    contents: text
  });

  return response.embeddings?.[0]?.values ?? [];
}

export async function createGroundedAnswer(
  question: string,
  context: string
): Promise<string> {
  if (!ai) {
    throw new Error("GEMINI_API_KEY is missing");
  }

  const prompt = `
You are an Enterprise Knowledge Assistant.

Answer ONLY using the supplied context.

If the answer is not present in the context, respond exactly with:

Insufficient information

Context:
${context}

Question:
${question}
`;

  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash",
    contents: prompt
  });

  return (
    response.text?.trim() ??
    "Insufficient information"
  );
}