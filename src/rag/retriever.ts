import fs from 'fs/promises';
import path from 'path';
import OpenAI from 'openai';

export type DocChunk = {
  id: string;
  text: string;
  source: string; // filename
  embedding: number[];
};

export type VectorIndex = {
  chunks: DocChunk[];
};

export async function loadIndex(indexPath: string): Promise<VectorIndex> {
  try {
    const raw = await fs.readFile(indexPath, 'utf-8');
    return JSON.parse(raw) as VectorIndex;
  } catch {
    return { chunks: [] };
  }
}

export async function retrieveContext(index: VectorIndex, query: string, k: number): Promise<Array<DocChunk & { score: number }>> {
  if (!query.trim() || index.chunks.length === 0) return [];

  const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
  const embedResp = await openai.embeddings.create({
    model: process.env.EMBEDDING_MODEL || 'text-embedding-3-small',
    input: query
  });
  const queryEmbedding = embedResp.data[0].embedding;

  function cosineSimilarity(a: number[], b: number[]): number {
    const dot = a.reduce((sum, ai, i) => sum + ai * b[i], 0);
    const magA = Math.sqrt(a.reduce((sum, ai) => sum + ai * ai, 0));
    const magB = Math.sqrt(b.reduce((sum, bi) => sum + bi * bi, 0));
    return magA && magB ? dot / (magA * magB) : 0;
  }

  const scored = index.chunks.map(chunk => ({
    ...chunk,
    score: cosineSimilarity(queryEmbedding, chunk.embedding)
  }));

  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, k);
}
