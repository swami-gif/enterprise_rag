# Enterprise Knowledge Assistant

A production-oriented full-stack RAG application for uploading internal documents, processing them into chunks, indexing knowledge, and answering employee questions only from uploaded sources.

## Stack

- Frontend: React, Vite, TypeScript, Tailwind CSS, React Router, React Query, Axios, Lucide Icons
- Backend: Node.js, Express, TypeScript
- Auth: JWT, bcrypt password hashing, protected APIs, role-based access control
- Database: MySQL with Prisma ORM
- RAG: document parsing, text cleaning, chunking, Gemini embeddings and Gemini 2.5 Flash answer generation, optional ChromaDB integration with MySQL fallback retrieval

## Quick Start

```bash
npm.cmd install
copy server\.env.example server\.env
npm.cmd run prisma:generate
npm.cmd run prisma:migrate
npm.cmd run seed
npm.cmd run dev
```

Set `GEMINI_API_KEY` in `server/.env` for Gemini 2.5 Flash answers. Without it, the server indexes and searches documents locally but returns `LLM couldn't answer.` for chat generation.

Default seeded login:

- Email: `admin@enterprise.local`
- Password: `Admin@12345`
