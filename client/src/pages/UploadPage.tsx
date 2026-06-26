import { ChangeEvent, DragEvent, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { CheckCircle2, FileUp, UploadCloud, XCircle } from "lucide-react";
import { api, getErrorMessage } from "../api/client";
import { PageHeader } from "../components/PageHeader";

const accepted = [".pdf", ".docx", ".txt"];

export default function UploadPage() {
  const queryClient = useQueryClient();
  const [files, setFiles] = useState<File[]>([]);
  const [error, setError] = useState("");
  const [progress, setProgress] = useState(0);

  const uploadMutation = useMutation({
    mutationFn: async () => {
      const formData = new FormData();
      files.forEach((file) => formData.append("files", file));
      return api.post("/documents/upload", formData, {
        onUploadProgress: (event) => {
          if (event.total) setProgress(Math.round((event.loaded / event.total) * 100));
        }
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["documents"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
      setFiles([]);
      setProgress(100);
    },
    onError: (err) => setError(getErrorMessage(err))
  });

  function addFiles(nextFiles: File[]) {
    setError("");
    const invalid = nextFiles.find((file) => !accepted.some((ext) => file.name.toLowerCase().endsWith(ext)));
    if (invalid) {
      setError("Only PDF, DOCX, and TXT files are supported");
      return;
    }
    const oversized = nextFiles.find((file) => file.size > 25 * 1024 * 1024);
    if (oversized) {
      setError("Maximum file size is 25 MB");
      return;
    }
    setFiles((current) => [...current, ...nextFiles.filter((file) => !current.some((item) => item.name === file.name && item.size === file.size))]);
  }

  function onInput(event: ChangeEvent<HTMLInputElement>) {
    addFiles(Array.from(event.target.files ?? []));
  }

  function onDrop(event: DragEvent<HTMLLabelElement>) {
    event.preventDefault();
    addFiles(Array.from(event.dataTransfer.files));
  }

  return (
    <>
      <PageHeader title="Document Upload" eyebrow="Knowledge ingestion" />
      <div className="grid gap-6 xl:grid-cols-[1fr_360px]">
        <section className="card p-6">
          <label
            onDragOver={(event) => event.preventDefault()}
            onDrop={onDrop}
            className="flex min-h-72 cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed border-border bg-slate-50 p-8 text-center transition hover:border-primary hover:bg-primary/5"
          >
            <UploadCloud className="h-12 w-12 text-primary" />
            <p className="mt-4 text-lg font-bold text-navy">Drag and drop documents</p>
            <p className="mt-2 text-sm text-slate-500">PDF, DOCX, and TXT files up to 25 MB</p>
            <input type="file" multiple accept=".pdf,.docx,.txt" className="hidden" onChange={onInput} />
            <span className="btn-primary mt-5">
              <FileUp className="h-4 w-4" />
              Browse Files
            </span>
          </label>

          {error ? <div className="mt-4 rounded-lg border border-danger/30 bg-danger/5 p-3 text-sm text-red-700">{error}</div> : null}

          {files.length ? (
            <div className="mt-6 space-y-3">
              {files.map((file) => (
                <div key={`${file.name}-${file.size}`} className="flex items-center justify-between rounded-lg border border-border p-3">
                  <div>
                    <p className="font-semibold text-text">{file.name}</p>
                    <p className="text-xs text-slate-500">{(file.size / 1024 / 1024).toFixed(2)} MB</p>
                  </div>
                  <button className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-danger" onClick={() => setFiles((current) => current.filter((item) => item !== file))} aria-label="Remove file">
                    <XCircle className="h-5 w-5" />
                  </button>
                </div>
              ))}
            </div>
          ) : null}

          {uploadMutation.isPending || progress > 0 ? (
            <div className="mt-6">
              <div className="mb-2 flex justify-between text-sm font-semibold text-text">
                <span>Upload Status</span>
                <span>{progress}%</span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                <div className="h-full bg-primary transition-all" style={{ width: `${progress}%` }} />
              </div>
            </div>
          ) : null}

          <button className="btn-primary mt-6" disabled={!files.length || uploadMutation.isPending} onClick={() => uploadMutation.mutate()}>
            <UploadCloud className="h-4 w-4" />
            {uploadMutation.isPending ? "Processing" : "Upload and Process"}
          </button>
        </section>

        <aside className="card p-5">
          <h2 className="text-lg font-bold text-navy">Metadata Captured</h2>
          <div className="mt-4 space-y-3 text-sm text-slate-600">
            {["Document name", "Upload date", "File type", "File size", "Uploaded by", "Checksum duplicate detection"].map((item) => (
              <div key={item} className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-success" />
                {item}
              </div>
            ))}
          </div>
        </aside>
      </div>
    </>
  );
}
