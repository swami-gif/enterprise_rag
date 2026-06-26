import { Code2, Database, FileJson2, Network, Settings } from "lucide-react";
import { PageHeader } from "../components/PageHeader";

const envVars = [
  "DATABASE_URL=mysql://root:password@localhost:3306/enterprise_knowledge_assistant",
  "JWT_SECRET=replace-with-a-long-random-secret",
  "GEMINI_API_KEY=optional-for-gemini-2.5-flash-answers",
  "CHROMA_URL=http://localhost:8000",
  "CLIENT_ORIGIN=http://localhost:5173"
];

const apis = [
  "POST /auth/login",
  "POST /auth/logout",
  "POST /auth/register",
  "POST /documents/upload",
  "GET /documents",
  "GET /documents/:id",
  "DELETE /documents/:id",
  "POST /documents/reindex",
  "POST /search",
  "POST /chat",
  "POST /chat/history",
  "GET /analytics/dashboard",
  "GET /analytics/reports"
];

export default function TechnicalDocsPage() {
  return (
    <>
      <PageHeader title="Technical Documentation" eyebrow="Implementation reference" />
      <div className="grid gap-6 xl:grid-cols-2">
        <section className="card p-5">
          <h2 className="mb-4 flex items-center gap-2 text-lg font-bold text-navy"><Settings className="h-5 w-5 text-primary" />Setup Instructions</h2>
          <pre className="overflow-auto rounded-lg bg-navy p-4 text-sm text-slate-100">{`npm.cmd install
copy server\\.env.example server\\.env
npm.cmd run prisma:generate
npm.cmd run prisma:migrate
npm.cmd run seed
npm.cmd run dev`}</pre>
        </section>

        <section className="card p-5">
          <h2 className="mb-4 flex items-center gap-2 text-lg font-bold text-navy"><FileJson2 className="h-5 w-5 text-accent" />Environment Variables</h2>
          <div className="space-y-2">
            {envVars.map((item) => (
              <code key={item} className="block rounded-lg bg-slate-50 p-3 text-sm text-text">{item}</code>
            ))}
          </div>
        </section>

        <section className="card p-5">
          <h2 className="mb-4 flex items-center gap-2 text-lg font-bold text-navy"><Code2 className="h-5 w-5 text-primary" />Technology Stack</h2>
          <div className="grid gap-3 text-sm text-slate-600 sm:grid-cols-2">
            {["React", "Vite", "TypeScript", "Tailwind CSS", "React Query", "Axios", "Node.js", "Express", "Prisma", "MySQL", "ChromaDB", "Gemini"].map((item) => (
              <div key={item} className="rounded-lg border border-border p-3 font-semibold">{item}</div>
            ))}
          </div>
        </section>

        <section className="card p-5">
          <h2 className="mb-4 flex items-center gap-2 text-lg font-bold text-navy"><Database className="h-5 w-5 text-accent" />Database Schema</h2>
          <div className="space-y-2 text-sm text-slate-600">
            {["Users: id, name, email, password, role, createdAt", "Documents: id, name, type, size, uploadDate, status", "DocumentChunks: id, documentId, chunkText, embeddingId", "ChatHistory: id, userId, question, answer, createdAt", "Sessions: id, userId, tokenHash, expiresAt, revokedAt"].map((item) => (
              <p key={item} className="rounded-lg bg-slate-50 p-3">{item}</p>
            ))}
          </div>
        </section>

        <section className="card p-5 xl:col-span-2">
          <h2 className="mb-4 flex items-center gap-2 text-lg font-bold text-navy"><Network className="h-5 w-5 text-primary" />API Documentation</h2>
          <div className="grid gap-2 md:grid-cols-2 xl:grid-cols-3">
            {apis.map((api) => (
              <code key={api} className="rounded-lg border border-border bg-slate-50 p-3 text-sm text-text">{api}</code>
            ))}
          </div>
        </section>
      </div>
    </>
  );
}
