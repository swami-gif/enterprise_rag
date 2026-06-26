import { useQuery } from "@tanstack/react-query";
import { AlertTriangle, CheckCircle2, Gauge, Percent, Timer, XCircle } from "lucide-react";
import { api } from "../api/client";
import { PageHeader } from "../components/PageHeader";
import { LoadingState } from "../components/StateViews";
import { StatCard } from "../components/StatCard";

export default function EvaluationPage() {
  const { data, isLoading } = useQuery({
    queryKey: ["evaluation"],
    queryFn: async () => (await api.get("/analytics/reports")).data
  });

  if (isLoading) return <LoadingState label="Loading evaluation report" />;

  return (
    <>
      <PageHeader title="Evaluation Report" eyebrow="Answer quality monitoring" />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <StatCard icon={Gauge} label="Total Queries" value={data.totalQueries} />
        <StatCard icon={CheckCircle2} label="Successful Responses" value={data.successfulResponses} tone="success" />
        <StatCard icon={XCircle} label="Failed Responses" value={data.failedResponses} tone="warning" />
        <StatCard icon={Timer} label="Average Response Time" value={`${data.averageResponseTime} ms`} />
        <StatCard icon={Percent} label="Accuracy Percentage" value={`${data.accuracyPercentage}%`} tone="accent" />
        <StatCard icon={AlertTriangle} label="Hallucination Rate" value={`${data.hallucinationRate}%`} tone="success" />
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-2">
        <section className="card p-5">
          <h2 className="mb-4 text-lg font-bold text-navy">Successful Response Examples</h2>
          <div className="space-y-3">
            {data.successfulExamples.length ? data.successfulExamples.map((item: any) => (
              <div key={item.id} className="rounded-lg border border-border p-3">
                <p className="text-sm font-semibold text-text">{item.question}</p>
                <p className="mt-2 line-clamp-3 text-sm text-slate-600">{item.answer}</p>
              </div>
            )) : <p className="text-sm text-slate-500">No successful responses recorded.</p>}
          </div>
        </section>
        <section className="card p-5">
          <h2 className="mb-4 text-lg font-bold text-navy">Failed Response Examples</h2>
          <div className="space-y-3">
            {data.failedExamples.length ? data.failedExamples.map((item: any) => (
              <div key={item.id} className="rounded-lg border border-border p-3">
                <p className="text-sm font-semibold text-text">{item.question}</p>
                <p className="mt-2 text-sm text-slate-600">{item.answer}</p>
              </div>
            )) : <p className="text-sm text-slate-500">No failed responses recorded.</p>}
          </div>
        </section>
      </div>
    </>
  );
}
