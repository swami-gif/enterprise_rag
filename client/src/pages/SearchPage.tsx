import { FormEvent, useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { Search } from "lucide-react";
import { Link } from "react-router-dom";
import { api } from "../api/client";
import { PageHeader } from "../components/PageHeader";
import { EmptyState } from "../components/StateViews";
import type { SearchResult } from "../types";

export default function SearchPage() {
  const [query, setQuery] = useState("");
  const [searchType, setSearchType] = useState<"semantic" | "keyword">("semantic");
  const [fileType, setFileType] = useState("");
  const [results, setResults] = useState<SearchResult[]>([]);

  const searchMutation = useMutation({
    mutationFn: async () => (await api.post("/search", { query, searchType, fileType: fileType || undefined, limit: 10 })).data,
    onSuccess: (data) => setResults(data.results)
  });

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    if (query.trim().length > 1) searchMutation.mutate();
  }

  return (
    <>
      <PageHeader title="Semantic Search" eyebrow="Retrieve matching knowledge" />
      <form className="card p-4" onSubmit={onSubmit}>
        <div className="grid gap-3 lg:grid-cols-[1fr_170px_150px_auto]">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <input className="input pl-10" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search uploaded knowledge" />
          </div>
          <select className="input" value={searchType} onChange={(event) => setSearchType(event.target.value as "semantic" | "keyword")}>
            <option value="semantic">Semantic Search</option>
            <option value="keyword">Keyword Search</option>
          </select>
          <select className="input" value={fileType} onChange={(event) => setFileType(event.target.value)}>
            <option value="">All files</option>
            <option value="PDF">PDF</option>
            <option value="DOCX">DOCX</option>
            <option value="TXT">TXT</option>
          </select>
          <button className="btn-primary" disabled={searchMutation.isPending}>
            <Search className="h-4 w-4" />
            Search
          </button>
        </div>
      </form>

      <div className="mt-6 space-y-4">
        {searchMutation.isPending ? (
          <div className="card p-5 text-sm text-slate-500">Searching indexed chunks...</div>
        ) : results.length ? (
          results.map((result) => (
            <article key={result.chunkId} className="card p-5">
              <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                <div>
                  <Link className="text-lg font-bold text-primary hover:underline" to={`/library/${result.documentId}`}>
                    {result.documentName}
                  </Link>
                  <p className="mt-1 text-xs font-semibold text-slate-500">{result.fileType} · Chunk {result.chunkIndex + 1}</p>
                </div>
                <span className="rounded-full bg-accent/10 px-3 py-1 text-xs font-bold text-teal-700">
                  {(result.similarityScore * 100).toFixed(1)}% match
                </span>
              </div>
              <p className="mt-4 text-sm leading-7 text-text">{result.chunkText}</p>
            </article>
          ))
        ) : (
          <EmptyState title="No search results" description="Run a semantic or keyword search against indexed documents." />
        )}
      </div>
    </>
  );
}
