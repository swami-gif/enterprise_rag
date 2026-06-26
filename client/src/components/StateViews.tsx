import { AlertCircle, FileSearch, Loader2 } from "lucide-react";

export function LoadingState({ label = "Loading" }: { label?: string }) {
  return (
    <div className="flex min-h-40 items-center justify-center gap-3 rounded-lg border border-dashed border-border bg-white text-sm text-slate-500">
      <Loader2 className="h-5 w-5 animate-spin text-primary" />
      {label}
    </div>
  );
}

export function EmptyState({ title, description }: { title: string; description: string }) {
  return (
    <div className="flex min-h-40 flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-border bg-white p-6 text-center">
      <FileSearch className="h-8 w-8 text-accent" />
      <h3 className="text-sm font-semibold text-text">{title}</h3>
      <p className="max-w-md text-sm text-slate-500">{description}</p>
    </div>
  );
}

export function ErrorState({ message }: { message: string }) {
  return (
    <div className="flex min-h-32 items-center gap-3 rounded-lg border border-danger/30 bg-danger/5 p-4 text-sm text-red-700">
      <AlertCircle className="h-5 w-5" />
      {message}
    </div>
  );
}
