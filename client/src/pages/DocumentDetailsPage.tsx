import { useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { Database, FileText, Layers3, Timer } from "lucide-react";
import { api } from "../api/client";
import { PageHeader } from "../components/PageHeader";
import { LoadingState, ErrorState } from "../components/StateViews";
import { StatusBadge } from "../components/StatusBadge";
import type { DocumentRecord } from "../types";

export default function DocumentDetailsPage() {
  const { id } = useParams();
  const { data, isLoading, error } = useQuery({
    queryKey: ["document", id],
    queryFn: async () => (await api.get(`/documents/${id}`)).data,
    enabled: Boolean(id)
  });

  if (isLoading) return <LoadingState label="Loading document" />;
  if (error) return <ErrorState message="Document could not be loaded" />;

  const document = data.document as DocumentRecord;

  return (
    <>
      <PageHeader title={document.name} eyebrow="Document details" />
      <div className="grid gap-6 xl:grid-cols-[360px_1fr]">
        <aside className="space-y-6">
          <section className="card p-5">
            <h2 className="mb-4 text-lg font-bold text-navy">Overview</h2>
            <dl className="space-y-3 text-sm">
              <div className="flex justify-between gap-4"><dt className="text-slate-500">Type</dt><dd className="font-semibold">{document.type}</dd></div>
              <div className="flex justify-between gap-4"><dt className="text-slate-500">Status</dt><dd><StatusBadge value={document.status} /></dd></div>
              <div className="flex justify-between gap-4"><dt className="text-slate-500">Size</dt><dd className="font-semibold">{(document.size / 1024 / 1024).toFixed(2)} MB</dd></div>
              <div className="flex justify-between gap-4"><dt className="text-slate-500">Uploaded</dt><dd className="font-semibold text-right">{new Date(document.uploadDate).toLocaleString()}</dd></div>
              <div className="flex justify-between gap-4"><dt className="text-slate-500">Uploaded By</dt><dd className="font-semibold text-right">{document.uploadedBy?.name}</dd></div>
            </dl>
          </section>

          <section className="grid gap-4">
            <div className="card p-5">
              <div className="flex items-center gap-3">
                <Layers3 className="h-5 w-5 text-primary" />
                <div>
                  <p className="text-sm text-slate-500">Chunks</p>
                  <p className="text-2xl font-bold text-navy">{document.chunks?.length ?? 0}</p>
                </div>
              </div>
            </div>
            <div className="card p-5">
              <div className="flex items-center gap-3">
                <Timer className="h-5 w-5 text-accent" />
                <div>
                  <p className="text-sm text-slate-500">Processing Time</p>
                  <p className="text-2xl font-bold text-navy">{document.processingTime ?? 0} ms</p>
                </div>
              </div>
            </div>
          </section>
        </aside>

        <div className="space-y-6">
          <section className="card p-5">
            <h2 className="mb-4 flex items-center gap-2 text-lg font-bold text-navy">
              <FileText className="h-5 w-5 text-primary" />
              Content Preview
            </h2>
            <div className="max-h-96 overflow-auto rounded-lg bg-slate-50 p-4 text-sm leading-7 text-slate-700">
              {document.extractedText?.slice(0, 5000) || document.errorMessage || "No extracted content available."}
            </div>
          </section>

          <section className="card p-5">
            <h2 className="mb-4 flex items-center gap-2 text-lg font-bold text-navy">
              <Database className="h-5 w-5 text-accent" />
              Chunk Preview
            </h2>
            <div className="space-y-3">
              {(document.chunks ?? []).slice(0, 6).map((chunk) => (
                <div key={chunk.id} className="rounded-lg border border-border p-4">
                  <div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-xs font-semibold text-slate-500">
                    <span>Chunk {chunk.chunkIndex + 1}</span>
                    <span>{chunk.tokenCount} estimated tokens · {chunk.embeddingId ? "Embedding generated" : "Embedding pending"}</span>
                  </div>
                  <p className="line-clamp-4 text-sm leading-6 text-text">{chunk.chunkText}</p>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
    </>
  );
}
