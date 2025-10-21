import OpenAI from 'openai';
import dotenv from 'dotenv';
import path from 'path';
import { loadIndex, retrieveContext } from './retriever';

dotenv.config();

const SYSTEM_PROMPT = `You are AfroTech 2025 Assistant. Be concise, accurate, and actionable.
If asked about schedule, speakers, venue, travel, tickets, or FAQs, use the retrieved context.
Cite sources with (Doc: <filename>) when directly quoting or relying on a doc.`;

export type ChatMessage = { role: 'system' | 'user' | 'assistant'; content: string };

export async function createAfrotechAssistant() {
  const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
  const indexPath = path.join(process.cwd(), 'data', 'afrotech-2025', 'index.json');
  const index = await loadIndex(indexPath);

  async function reply(messages: ChatMessage[]): Promise<string> {
    const userLatest = [...messages].reverse().find(m => m.role === 'user');

    const contextChunks = userLatest
      ? await retrieveContext(index, userLatest.content, 6)
      : [];

    const contextText = contextChunks
      .map(c => `From ${c.source} (score ${c.score.toFixed(3)}):\n${c.text}`)
      .join('\n\n---\n\n');

    const system: ChatMessage = { role: 'system', content: SYSTEM_PROMPT };
    const contextMsg: ChatMessage = {
      role: 'system',
      content: contextText ? `Context:\n\n${contextText}` : 'Context: (none)'
    };

    const finalMessages: ChatMessage[] = [system, contextMsg, ...messages];

    const response = await openai.chat.completions.create({
      model: process.env.OPENAI_MODEL || 'gpt-4o-mini',
      messages: finalMessages as any,
      temperature: 0.2,
    });

    return response.choices[0]?.message?.content ?? '';
  }

  return { reply };
}
