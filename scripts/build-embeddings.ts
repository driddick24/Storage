import fs from 'fs/promises';
import path from 'path';
import dotenv from 'dotenv';
import OpenAI from 'openai';

dotenv.config();

const DATA_DIR = path.join(process.cwd(), 'data', 'afrotech-2025');
const INDEX_PATH = path.join(DATA_DIR, 'index.json');

async function readMarkdownFiles(dir: string): Promise<Array<{ filename: string; content: string }>> {
  const entries = await fs.readdir(dir, { withFileTypes: true });
  const files: Array<{ filename: string; content: string }> = [];
  for (const entry of entries) {
    if (entry.isFile() && entry.name.endsWith('.md')) {
      const content = await fs.readFile(path.join(dir, entry.name), 'utf-8');
      files.push({ filename: entry.name, content });
    }
  }
  return files;
}

function chunkText(text: string, chunkSize = 1200, overlap = 150): string[] {
  const words = text.split(/\s+/);
  const chunks: string[] = [];
  let i = 0;
  while (i < words.length) {
    const slice = words.slice(i, i + chunkSize);
    chunks.push(slice.join(' '));
    if (i + chunkSize >= words.length) break;
    i += chunkSize - overlap;
  }
  return chunks;
}

async function main() {
  const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
  await fs.mkdir(DATA_DIR, { recursive: true });

  const files = await readMarkdownFiles(DATA_DIR);
  const allChunks: any[] = [];

  for (const file of files) {
    const chunks = chunkText(file.content);
    for (let idx = 0; idx < chunks.length; idx++) {
      const text = chunks[idx];
      const { data } = await openai.embeddings.create({
        model: process.env.EMBEDDING_MODEL || 'text-embedding-3-small',
        input: text
      });
      allChunks.push({
        id: `${file.filename}::${idx}`,
        text,
        source: file.filename,
        embedding: data[0].embedding
      });
    }
  }

  await fs.writeFile(INDEX_PATH, JSON.stringify({ chunks: allChunks }, null, 2), 'utf-8');
  console.log(`Wrote index with ${allChunks.length} chunks to ${INDEX_PATH}`);
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
