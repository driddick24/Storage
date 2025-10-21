import express, { Request, Response } from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import { createAfrotechAssistant } from './rag/assistant';

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

const PORT = process.env.PORT ? Number(process.env.PORT) : 3000;

// Serve static UI
app.use('/', express.static(path.join(process.cwd(), 'public')));

app.post('/api/chat', async (req: Request, res: Response) => {
  try {
    const { messages } = req.body as { messages: Array<{ role: 'user' | 'assistant' | 'system'; content: string }> };
    const assistant = await createAfrotechAssistant();
    const reply = await assistant.reply(messages ?? []);
    res.json({ reply });
  } catch (error: any) {
    console.error(error);
    res.status(500).json({ error: error?.message ?? 'Server error' });
  }
});

app.listen(PORT, () => {
  console.log(`AfroTech 2025 GPT server running on http://localhost:${PORT}`);
});
