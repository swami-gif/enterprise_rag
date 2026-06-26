import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { Area, AreaChart, Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Bot, Database, FileText, FileType2, MessageSquare, Upload } from "lucide-react";
import { api } from "../api/client";
import { PageHeader } from "../components/PageHeader";
import { LoadingState, EmptyState } from "../components/StateViews";
import { StatCard } from "../components/StatCard";
import { StatusBadge } from "../components/StatusBadge";

export default function DashboardPage() {
  const { data, isLoading } = useQuery({
    queryKey: ["dashboard"],
    queryFn: async () => (await api.get("/analytics/dashboard")).data
  });

  if (isLoading) return <LoadingState label="Loading dashboard" />;

  const uploadTrends = data?.uploadTrends?.length ? data.uploadTrends : [{ date: "No data", uploads: 0 }];
  const usageAnalytics = data?.usageAnalytics?.length ? data.usageAnalytics : [{ label: "No usage", value: 0 }];

  return (
    <>
      <PageHeader
        title="Dashboard"
        eyebrow="Knowledge operations"
        actions={
          <>
            <Link className="btn-secondary" to="/search">
              <FileText className="h-4 w-4" />
              Search Documents
            </Link>
            <Link className="btn-primary" to="/upload">
              <Upload className="h-4 w-4" />
              Upload Documents
            </Link>
          </>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <StatCard icon={Database} label="Total Documents" value={data.totalDocuments} />
        <StatCard icon={FileText} label="PDFs Uploaded" value={data.pdfsUploaded} tone="accent" />
        <StatCard icon={FileType2} label="DOCX Uploaded" value={data.docxUploaded} tone="warning" />
        <StatCard icon={FileText} label="TXT Uploaded" value={data.txtUploaded} tone="success" />
        <StatCard icon={MessageSquare} label="Questions Asked" value={data.questionsAsked} />
        <StatCard icon={Bot} label="Indexed Documents" value={data.indexedDocuments} tone="accent" />
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-2">
        <section className="card p-5">
          <h2 className="mb-4 text-lg font-bold text-navy">Upload Trends</h2>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={uploadTrends}>
                <defs>
                  <linearGradient id="uploads" x1="0" x2="0" y1="0" y2="1">
                    <stop offset="5%" stopColor="#2563EB" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#14B8A6" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke="#E2E8F0" vertical={false} />
                <XAxis dataKey="date" tick={{ fontSize: 12 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                <Tooltip />
                <Area type="monotone" dataKey="uploads" stroke="#2563EB" fill="url(#uploads)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="card p-5">
          <h2 className="mb-4 text-lg font-bold text-navy">Usage Analytics</h2>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={usageAnalytics}>
                <CartesianGrid stroke="#E2E8F0" vertical={false} />
                <XAxis dataKey="label" tick={{ fontSize: 12 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                <Tooltip />
                <Bar dataKey="value" fill="#14B8A6" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-2">
        <section className="card p-5">
          <h2 className="mb-4 text-lg font-bold text-navy">Recent Uploads</h2>
          {data.recentUploads.length ? (
            <div className="space-y-3">
              {data.recentUploads.map((doc: any) => (
                <Link key={doc.id} to={`/library/${doc.id}`} className="flex items-center justify-between rounded-lg border border-border p-3 transition hover:border-primary">
                  <div>
                    <p className="font-semibold text-text">{doc.name}</p>
                    <p className="text-xs text-slate-500">{doc.type} · {new Date(doc.uploadDate).toLocaleString()}</p>
                  </div>
                  <StatusBadge value={doc.status} />
                </Link>
              ))}
            </div>
          ) : (
            <EmptyState title="No uploads yet" description="Uploaded documents will appear here after processing begins." />
          )}
        </section>

        <section className="card p-5">
          <h2 className="mb-4 text-lg font-bold text-navy">Recent Questions</h2>
          {data.recentQuestions.length ? (
            <div className="space-y-3">
              {data.recentQuestions.map((item: any) => (
                <div key={item.id} className="rounded-lg border border-border p-3">
                  <p className="font-semibold text-text">{item.question}</p>
                  <p className="mt-1 text-xs text-slate-500">{item.wasAnswered ? "Answered" : "LLM couldn't answer"} · {new Date(item.createdAt).toLocaleString()}</p>
                </div>
              ))}
            </div>
          ) : (
            <EmptyState title="No questions yet" description="Assistant usage will appear here once employees ask questions." />
          )}
        </section>
      </div>
    </>
  );
}
