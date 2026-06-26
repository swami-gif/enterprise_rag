import { AlertCircle, Globe2, Layers, LineChart, SearchCheck, ShieldCheck, Wand2 } from "lucide-react";
import { PageHeader } from "../components/PageHeader";

const sections = [
  {
    title: "Current Limitations",
    icon: AlertCircle,
    items: ["OCR is not included for scanned documents", "ChromaDB availability depends on a running service", "Evaluation metrics use operational outcomes unless human labels are added"]
  },
  {
    title: "Scaling Challenges",
    icon: LineChart,
    items: ["Large collections need background workers for ingestion", "Embedding cost controls need batching and retry queues", "Tenant isolation should be introduced for multi-organization deployments"]
  },
  {
    title: "Future Enhancements",
    icon: Wand2,
    items: ["Multi-language support", "OCR support", "Document versioning", "Hybrid search", "Advanced analytics"]
  }
];

const roadmap = [
  { label: "Multi-language support", icon: Globe2 },
  { label: "Hybrid search", icon: SearchCheck },
  { label: "Document versioning", icon: Layers },
  { label: "Advanced compliance analytics", icon: ShieldCheck }
];

export default function FuturePage() {
  return (
    <>
      <PageHeader title="Future Enhancements" eyebrow="Product roadmap" />
      <div className="grid gap-6 xl:grid-cols-3">
        {sections.map((section) => (
          <section key={section.title} className="card p-5">
            <div className="mb-4 flex items-center gap-3">
              <div className="rounded-lg bg-primary/10 p-2 text-primary"><section.icon className="h-5 w-5" /></div>
              <h2 className="text-lg font-bold text-navy">{section.title}</h2>
            </div>
            <div className="space-y-3">
              {section.items.map((item) => (
                <p key={item} className="rounded-lg bg-slate-50 p-3 text-sm text-slate-600">{item}</p>
              ))}
            </div>
          </section>
        ))}
      </div>
      <section className="card mt-6 p-5">
        <h2 className="mb-4 text-lg font-bold text-navy">Planned Capabilities</h2>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {roadmap.map((item) => (
            <div key={item.label} className="rounded-lg border border-border p-4">
              <item.icon className="mb-3 h-6 w-6 text-accent" />
              <p className="font-semibold text-text">{item.label}</p>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
