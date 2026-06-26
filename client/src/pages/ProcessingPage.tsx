import { useQuery } from "@tanstack/react-query";
import { CheckCircle2, CircleDashed, DatabaseZap, FileCheck2, FileInput, Layers3, ScanText, Sparkles } from "lucide-react";
import { api } from "../api/client";
import { PageHeader } from "../components/PageHeader";
import { LoadingState } from "../components/StateViews";
import { StatusBadge } from "../components/StatusBadge";
import type { DocumentRecord } from "../types";

const steps = [
  { label: "Document Uploaded", icon: FileInput },
  { label: "Text Extracted", icon: ScanText },
  { label: "Text Cleaned", icon: FileCheck2 },
  { label: "Chunks Generated", icon: Layers3 },
  { label: "Embeddings Generated", icon: Sparkles },
  { label: "Stored In Vector Database", icon: DatabaseZap }
];

export default function ProcessingPage() {
  const { data, isLoading } = useQuery({
    queryKey: ["documents", "processing"],
    queryFn: async () => (await api.get("/documents", { params: { pageSize: 100 } })).data
  });

  if (isLoading) return <LoadingState label="Loading processing metrics" />;

  const documents = data.documents as DocumentRecord[];
  const totalChunks = documents.reduce((sum, doc) => sum + (doc._count?.chunks ?? 0), 0);
  const embeddingsGenerated = totalChunks;
  const averageProcessing =
    documents.length === 0
      ? 0
      : Math.round(documents.reduce((sum, doc) => sum + (doc.processingTime ?? 0), 0) / documents.length);

  return (
    <>
      <PageHeader title="Knowledge Processing" eyebrow="Pipeline status" />
      <section className="card p-5">
        <div className="grid gap-4 md:grid-cols-3">
          <div className="rounded-lg border border-border p-4"><p className="text-sm text-slate-500">Total Chunks</p><p className="mt-2 text-3xl font-bold text-navy">{totalChunks}</p></div>
          <div className="rounded-lg border border-border p-4"><p className="text-sm text-slate-500">Embeddings Generated</p><p className="mt-2 text-3xl font-bold text-navy">{embeddingsGenerated}</p></div>
          <div className="rounded-lg border border-border p-4"><p className="text-sm text-slate-500">Average Processing Time</p><p className="mt-2 text-3xl font-bold text-navy">{averageProcessing} ms</p></div>
        </div>
      </section>

      <section className="mt-6 grid gap-4 lg:grid-cols-6">
        {steps.map((step, index) => (
          <div key={step.label} className="card p-4">
            <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <step.icon className="h-5 w-5" />
            </div>
            <p className="text-xs font-bold uppercase text-slate-400">Step {index + 1}</p>
            <p className="mt-1 text-sm font-semibold text-navy">{step.label}</p>
          </div>
        ))}
      </section>

      <section className="card mt-6 overflow-hidden">
        <div className="border-b border-border p-5">
          <h2 className="text-lg font-bold text-navy">Recent Pipeline Runs</h2>
        </div>
        <div className="divide-y divide-border">
          {documents.slice(0, 10).map((doc) => (
            <div key={doc.id} className="flex flex-col justify-between gap-3 p-4 sm:flex-row sm:items-center">
              <div>
                <p className="font-semibold text-text">{doc.name}</p>
                <p className="text-sm text-slate-500">{doc._count?.chunks ?? 0} chunks · {doc.processingTime ?? 0} ms</p>
              </div>
              <div className="flex items-center gap-3">
                {doc.status === "INDEXED" ? <CheckCircle2 className="h-5 w-5 text-success" /> : <CircleDashed className="h-5 w-5 text-warning" />}
                <StatusBadge value={doc.status} />
              </div>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
