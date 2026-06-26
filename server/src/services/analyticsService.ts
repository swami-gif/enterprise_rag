import { prisma } from "../config/prisma.js";

export async function getDashboardAnalytics() {
  const [documents, questionsAsked, recentUploads, recentQuestions] = await Promise.all([
    prisma.document.findMany({ include: { chunks: true } }),
    prisma.chatHistory.count(),
    prisma.document.findMany({
      take: 5,
      orderBy: { uploadDate: "desc" },
      select: { id: true, name: true, type: true, status: true, uploadDate: true }
    }),
    prisma.chatHistory.findMany({
      take: 5,
      orderBy: { createdAt: "desc" },
      select: { id: true, question: true, wasAnswered: true, createdAt: true }
    })
  ]);

  const byType = documents.reduce(
    (acc, doc) => ({ ...acc, [doc.type]: (acc[doc.type] ?? 0) + 1 }),
    {} as Record<string, number>
  );

  const trendMap = new Map<string, number>();
  documents.forEach((doc) => {
    const key = doc.uploadDate.toISOString().slice(0, 10);
    trendMap.set(key, (trendMap.get(key) ?? 0) + 1);
  });

  return {
    totalDocuments: documents.length,
    pdfsUploaded: byType.PDF ?? 0,
    docxUploaded: byType.DOCX ?? 0,
    txtUploaded: byType.TXT ?? 0,
    questionsAsked,
    indexedDocuments: documents.filter((doc) => doc.status === "INDEXED").length,
    totalChunks: documents.reduce((sum, doc) => sum + doc.chunks.length, 0),
    recentUploads,
    recentQuestions,
    uploadTrends: Array.from(trendMap.entries()).map(([date, uploads]) => ({ date, uploads })),
    usageAnalytics: [
      { label: "Answered", value: await prisma.chatHistory.count({ where: { wasAnswered: true } }) },
      { label: "Unanswered", value: await prisma.chatHistory.count({ where: { wasAnswered: false } }) }
    ]
  };
}

export async function getEvaluationReport() {
  const [totalQueries, successfulResponses, failedResponses, history] = await Promise.all([
    prisma.chatHistory.count(),
    prisma.chatHistory.count({ where: { wasAnswered: true } }),
    prisma.chatHistory.count({ where: { wasAnswered: false } }),
    prisma.chatHistory.findMany({ orderBy: { createdAt: "desc" }, take: 50 })
  ]);

  const averageResponseTime =
    history.length === 0
      ? 0
      : Math.round(history.reduce((sum, item) => sum + item.responseTimeMs, 0) / history.length);

  const accuracyPercentage = totalQueries ? Math.round((successfulResponses / totalQueries) * 100) : 0;
  const hallucinationRate = 0;

  return {
    totalQueries,
    successfulResponses,
    failedResponses,
    averageResponseTime,
    accuracyPercentage,
    hallucinationRate,
    successfulExamples: history.filter((item) => item.wasAnswered).slice(0, 5),
    failedExamples: history.filter((item) => !item.wasAnswered).slice(0, 5)
  };
}
