export function cleanText(input: string) {
  return input
    .replace(/\r/g, "\n")
    .replace(/[^\S\n]+/g, " ")
    .replace(/\n{3,}/g, "\n\n")
    .replace(/([a-z])-\n([a-z])/gi, "$1$2")
    .replace(/([^\n])\n([^\n])/g, "$1 $2")
    .replace(/[^\x09\x0A\x0D\x20-\x7E]/g, " ")
    .replace(/\s{2,}/g, " ")
    .trim();
}

export function chunkText(text: string, chunkSize = 1000, overlap = 200) {
  const chunks: string[] = [];
  let cursor = 0;

  while (cursor < text.length) {
    const end = Math.min(cursor + chunkSize, text.length);
    const chunk = text.slice(cursor, end).trim();

    if (chunk.length > 0) {
      chunks.push(chunk);
    }

    if (end === text.length) break;
    cursor = Math.max(0, end - overlap);
  }

  return chunks;
}

export function keywordScore(query: string, text: string) {
  const terms = new Set(
    query
      .toLowerCase()
      .split(/[^a-z0-9]+/)
      .filter((term) => term.length > 2)
  );

  if (terms.size === 0) return 0;

  const lower = text.toLowerCase();
  let matches = 0;
  terms.forEach((term) => {
    if (lower.includes(term)) matches += 1;
  });

  return matches / terms.size;
}

export function cosineSimilarity(a: number[], b: number[]) {
  let dot = 0;
  let normA = 0;
  let normB = 0;
  const length = Math.min(a.length, b.length);

  for (let i = 0; i < length; i += 1) {
    dot += a[i] * b[i];
    normA += a[i] * a[i];
    normB += b[i] * b[i];
  }

  if (!normA || !normB) return 0;
  return dot / (Math.sqrt(normA) * Math.sqrt(normB));
}

export function deterministicEmbedding(input: string, dimensions = 256) {
  const vector = Array.from({ length: dimensions }, () => 0);
  const words = input.toLowerCase().split(/[^a-z0-9]+/).filter(Boolean);

  for (const word of words) {
    let hash = 0;
    for (let i = 0; i < word.length; i += 1) {
      hash = (hash * 31 + word.charCodeAt(i)) >>> 0;
    }
    vector[hash % dimensions] += 1;
  }

  const norm = Math.sqrt(vector.reduce((sum, value) => sum + value * value, 0)) || 1;
  return vector.map((value) => value / norm);
}

export function tokenEstimate(text: string) {
  return Math.ceil(text.length / 4);
}
