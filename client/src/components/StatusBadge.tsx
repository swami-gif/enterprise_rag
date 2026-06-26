const styles: Record<string, string> = {
  INDEXED: "bg-success/10 text-green-700 border-success/30",
  PROCESSING: "bg-primary/10 text-primary border-primary/30",
  UPLOADED: "bg-slate-100 text-slate-700 border-slate-200",
  FAILED: "bg-danger/10 text-red-700 border-danger/30",
  ADMIN: "bg-navy text-white border-navy",
  USER: "bg-accent/10 text-teal-700 border-accent/30"
};

export function StatusBadge({ value }: { value: string }) {
  return (
    <span className={`inline-flex rounded-full border px-2.5 py-1 text-xs font-semibold ${styles[value] ?? styles.UPLOADED}`}>
      {value}
    </span>
  );
}
