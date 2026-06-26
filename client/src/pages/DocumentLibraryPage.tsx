import { Link } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Download, Eye, RefreshCcw, Search, Trash2 } from "lucide-react";
import { useState } from "react";
import { api } from "../api/client";
import { PageHeader } from "../components/PageHeader";
import { EmptyState, LoadingState } from "../components/StateViews";
import { StatusBadge } from "../components/StatusBadge";
import { useAuth } from "../context/AuthContext";
import type { DocumentRecord } from "../types";

export default function DocumentLibraryPage() {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const isAdmin = user?.role === "ADMIN";
  const [search, setSearch] = useState("");
  const [type, setType] = useState("");
  const [status, setStatus] = useState("");

  const { data, isLoading } = useQuery({
    queryKey: ["documents", search, type, status],
    queryFn: async () => (await api.get("/documents", { params: { search, type: type || undefined, status: status || undefined } })).data
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => api.delete(`/documents/${id}`),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["documents"] })
  });

  const reindexMutation = useMutation({
    mutationFn: async (documentId: string) => api.post("/documents/reindex", { documentId }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["documents"] })
  });

  async function downloadDocument(doc: DocumentRecord) {
    const response = await api.get(`/documents/${doc.id}/download`, { responseType: "blob" });
    const url = URL.createObjectURL(response.data);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = doc.originalName || doc.name;
    anchor.click();
    URL.revokeObjectURL(url);
  }

  return (
    <>
      <PageHeader title="Document Library" eyebrow="Managed knowledge sources" />
      <section className="card mb-5 p-4">
        <div className="grid gap-3 md:grid-cols-[1fr_180px_180px]">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <input className="input pl-10" placeholder="Search by document name" value={search} onChange={(event) => setSearch(event.target.value)} />
          </div>
          <select className="input" value={type} onChange={(event) => setType(event.target.value)}>
            <option value="">All types</option>
            <option value="PDF">PDF</option>
            <option value="DOCX">DOCX</option>
            <option value="TXT">TXT</option>
          </select>
          <select className="input" value={status} onChange={(event) => setStatus(event.target.value)}>
            <option value="">All statuses</option>
            <option value="UPLOADED">Uploaded</option>
            <option value="PROCESSING">Processing</option>
            <option value="INDEXED">Indexed</option>
            <option value="FAILED">Failed</option>
          </select>
        </div>
      </section>

      {isLoading ? (
        <LoadingState label="Loading documents" />
      ) : data.documents.length ? (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-border text-sm">
              <thead className="bg-slate-50 text-left text-xs font-bold uppercase text-slate-500">
                <tr>
                  <th className="px-4 py-3">Document Name</th>
                  <th className="px-4 py-3">Type</th>
                  <th className="px-4 py-3">Upload Date</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Chunks</th>
                  {isAdmin ? <th className="px-4 py-3">Actions</th> : null}
                </tr>
              </thead>
              <tbody className="divide-y divide-border bg-white">
                {data.documents.map((doc: DocumentRecord) => (
                  <tr key={doc.id} className="hover:bg-slate-50">
                    <td className="px-4 py-3 font-semibold text-text">{doc.name}</td>
                    <td className="px-4 py-3">{doc.type}</td>
                    <td className="px-4 py-3">{new Date(doc.uploadDate).toLocaleString()}</td>
                    <td className="px-4 py-3"><StatusBadge value={doc.status} /></td>
                    <td className="px-4 py-3">{doc._count?.chunks ?? 0}</td>
                    {isAdmin ? (
                      <td className="px-4 py-3">
                        <div className="flex gap-1">
                          <Link className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-primary" to={`/library/${doc.id}`} aria-label="View document">
                            <Eye className="h-4 w-4" />
                          </Link>
                          <button className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-primary" onClick={() => downloadDocument(doc)} aria-label="Download document">
                            <Download className="h-4 w-4" />
                          </button>
                          <button className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-primary" onClick={() => reindexMutation.mutate(doc.id)} aria-label="Reindex document">
                            <RefreshCcw className="h-4 w-4" />
                          </button>
                          <button className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-danger" onClick={() => deleteMutation.mutate(doc.id)} aria-label="Delete document">
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    ) : null}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <EmptyState title="No documents found" description="Upload documents or adjust filters to populate the library." />
      )}
    </>
  );
}
