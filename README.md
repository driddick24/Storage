# AfroTech 2025 Assistant (RAG + Web Chat)

A minimal Retrieval-Augmented Generation (RAG) chatbot tailored for AfroTech 2025. It includes:

- Express + TypeScript server with a `/api/chat` endpoint
- Local embeddings index built from Markdown docs in `data/afrotech-2025/`
- OpenAI chat completion with an AfroTech-specific system prompt
- Minimal web UI served from `public/`

## Quickstart

### 1) Install
```bash
npm install
```

### 2) Environment
Copy the example and fill your OpenAI API key:
```bash
cp .env.example .env
# then edit .env to set OPENAI_API_KEY
```
- `OPENAI_API_KEY`: required to build embeddings and chat
- `OPENAI_MODEL` (default: `gpt-4o-mini`)
- `EMBEDDING_MODEL` (default: `text-embedding-3-small`)
- `PORT` (default: `3000`)

### 3) Knowledge base
Seed docs live in `data/afrotech-2025/`:
- `overview.md`
- `faq.md`

Add or edit Markdown files in that folder to expand the knowledge base.

### 4) Build embeddings
```bash
npm run embed
```
This creates `data/afrotech-2025/index.json` (ignored by git). Re-run this whenever you update docs.

### 5) Run the app
- Dev mode (TypeScript directly):
```bash
npm run dev
```
- Or build and run:
```bash
npm run build && npm start
```

Open `http://localhost:3000` and chat.

## API
POST `/api/chat`
```json
{
  "messages": [
    { "role": "user", "content": "What's the AfroTech 2025 date?" }
  ]
}
```
Response:
```json
{ "reply": "...assistant answer..." }
```

## How it works
- `scripts/build-embeddings.ts` reads Markdown files, chunks them, and stores embeddings in `index.json`.
- `src/rag/retriever.ts` computes a query embedding and returns top-k chunks by cosine similarity.
- `src/rag/assistant.ts` injects a concise AfroTech 2025 system prompt and the retrieved context, then calls the OpenAI Chat API.
- `src/server.ts` exposes `/api/chat` and serves the web UI in `public/`.

## Customize
- Prompt: edit `src/rag/assistant.ts` `SYSTEM_PROMPT`.
- Models: set `OPENAI_MODEL` and `EMBEDDING_MODEL` in `.env`.
- Knowledge: add `.md` files under `data/afrotech-2025/` and re-run `npm run embed`.

## Notes
- Without `OPENAI_API_KEY`, the embed step and chat will fail.
- The web UI is intentionally minimal; feel free to replace it with your framework of choice.
