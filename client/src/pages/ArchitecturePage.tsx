import { ArrowDown, Bot, BrainCircuit, Database, FileCog, LockKeyhole, Monitor, Server } from "lucide-react";
import { PageHeader } from "../components/PageHeader";

const layers = [
  { label: "User", detail: "Employee or admin", icon: Monitor },
  { label: "Frontend", detail: "React enterprise SaaS UI", icon: Monitor },
  { label: "Backend", detail: "Express protected APIs", icon: Server },
  { label: "Authentication", detail: "JWT sessions and RBAC", icon: LockKeyhole },
  { label: "Document Processing", detail: "Parse, clean, chunk, embed", icon: FileCog },
  { label: "Vector Database", detail: "ChromaDB with MySQL fallback", icon: Database },
  { label: "Gemini", detail: "Embeddings and Gemini 2.5 Flash answers", icon: BrainCircuit },
  { label: "Response Generation", detail: "Citations and confidence", icon: Bot }
];

export default function ArchitecturePage() {
  return (
    <>
      <PageHeader title="System Architecture" eyebrow="End-to-end RAG flow" />
      <section className="card p-6">
        <div className="mx-auto max-w-3xl">
          {layers.map((layer, index) => (
            <div key={layer.label}>
              <div className="flex items-center gap-4 rounded-lg border border-border bg-white p-4 shadow-sm">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <layer.icon className="h-6 w-6" />
                </div>
                <div>
                  <p className="text-lg font-bold text-navy">{layer.label}</p>
                  <p className="text-sm text-slate-500">{layer.detail}</p>
                </div>
              </div>
              {index < layers.length - 1 ? (
                <div className="flex justify-center py-2 text-slate-400">
                  <ArrowDown className="h-5 w-5" />
                </div>
              ) : null}
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
