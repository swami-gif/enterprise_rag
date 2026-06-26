import { prisma } from "../config/prisma.js";
import { searchKnowledge } from "./searchService.js";
import { createGroundedAnswer, hasGemini } from "./geminiService.js";

const CANNOT_ANSWER = "No relevant answer found in the uploaded documents.";

export async function answerQuestion(
  userId: string,
  question: string
) {
  const started = Date.now();

  const sources = await searchKnowledge({
    query: question,
    searchType: "semantic",
    limit: 5
  });

  console.log("Sources Found:", sources.length);

  const averageConfidence = sources.length
    ? sources.reduce(
        (sum, source) => sum + source.similarityScore,
        0
      ) / sources.length
    : 0;

  console.log("Average Confidence:", averageConfidence);
  console.log("Gemini Enabled:", hasGemini());

  let answer = CANNOT_ANSWER;

  try {
    if (hasGemini() && sources.length > 0) {
      const context = sources
        .map(
          (source, index) =>
            `[Source ${index + 1}: ${source.documentName}, Chunk ${
              source.chunkIndex + 1
            }]\n${source.chunkText}`
        )
        .join("\n\n");

      const llmAnswer = await createGroundedAnswer(
        question,
        context
      );

      console.log("LLM Response:", llmAnswer);

      if (
        llmAnswer &&
        !llmAnswer.toLowerCase().includes("insufficient information")
      ) {
        answer = llmAnswer;
      }
    }
  } catch (error) {
    console.error("Gemini Error:", error);
  }

  const wasAnswered = answer !== CANNOT_ANSWER;
  const responseTimeMs = Date.now() - started;

  const chat = await prisma.chatHistory.create({
    data: {
      userId,
      question,
      answer,
      wasAnswered,
      confidenceScore: Number(
        Math.min(averageConfidence, 1).toFixed(4)
      ),
      responseTimeMs,
      sources: JSON.stringify(sources)
    }
  });

  return {
    answer,
    confidenceScore: chat.confidenceScore,
    responseTimeMs,
    sources,
    modelMode: hasGemini()
      ? "gemini-2.5-flash"
      : "no-llm-configured"
  };
}