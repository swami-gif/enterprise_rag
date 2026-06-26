import { FormEvent, useEffect, useRef, useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { Bot, Clipboard, RefreshCcw, Send, UserRound } from "lucide-react";
import { Link } from "react-router-dom";
import { api } from "../api/client";
import { EmptyState } from "../components/StateViews";
import type { ChatMessage, DocumentRecord } from "../types";

const examples = [
  "What is the leave policy?",
  "What are onboarding steps?",
  "What security controls are required?",
  "Summarize employee travel policy.",
  "Which documents discuss cybersecurity controls?"
];

export default function AssistantPage() {
  const [question, setQuestion] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [lastQuestion, setLastQuestion] = useState("");
  const endRef = useRef<HTMLDivElement | null>(null);

  const documentsQuery = useQuery({
    queryKey: ["documents", "assistant"],
    queryFn: async () => (await api.get("/documents", { params: { pageSize: 20 } })).data
  });

  const historyQuery = useQuery({
    queryKey: ["chat-history"],
    queryFn: async () => (await api.post("/chat/history", { limit: 10 })).data
  });

  const chatMutation = useMutation({
    mutationFn: async (nextQuestion: string) => (await api.post("/chat", { question: nextQuestion })).data,
    onSuccess: (data) => {
      const id = crypto.randomUUID();
      const answer = data.answer as string;
      setMessages((current) => [
        ...current,
        { id, role: "assistant", content: "", sources: data.sources, confidenceScore: data.confidenceScore }
      ]);

      let cursor = 0;
      const interval = window.setInterval(() => {
        cursor = Math.min(answer.length, cursor + 8);
        setMessages((current) =>
          current.map((message) => (message.id === id ? { ...message, content: answer.slice(0, cursor) } : message))
        );
        if (cursor >= answer.length) window.clearInterval(interval);
      }, 18);
    }
  });

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, chatMutation.isPending]);

  function ask(nextQuestion: string) {
    const trimmed = nextQuestion.trim();
    if (!trimmed) return;
    setLastQuestion(trimmed);
    setMessages((current) => [...current, { id: crypto.randomUUID(), role: "user", content: trimmed }]);
    setQuestion("");
    chatMutation.mutate(trimmed);
  }

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    ask(question);
  }

  function copyResponse(content: string) {
    navigator.clipboard.writeText(content).catch(() => undefined);
  }

  return (
    <div className="grid min-h-[calc(100vh-3rem)] gap-6 xl:grid-cols-[320px_1fr]">
      <aside className="space-y-6">
        <section className="card p-5">
          <h2 className="mb-4 text-lg font-bold text-navy">Uploaded Documents</h2>
          <div className="space-y-3">
            {(documentsQuery.data?.documents ?? []).slice(0, 8).map((doc: DocumentRecord) => (
              <Link key={doc.id} to={`/library/${doc.id}`} className="block rounded-lg border border-border p-3 transition hover:border-primary">
                <p className="truncate text-sm font-semibold text-text">{doc.name}</p>
                <p className="mt-1 text-xs text-slate-500">{doc.type} · {doc.status}</p>
              </Link>
            ))}
            {!documentsQuery.data?.documents?.length ? <p className="text-sm text-slate-500">No documents uploaded.</p> : null}
          </div>
        </section>

        <section className="card p-5">
          <h2 className="mb-4 text-lg font-bold text-navy">Recent Chats</h2>
          <div className="space-y-3">
            {(historyQuery.data?.history ?? []).map((item: any) => (
              <button key={item.id} className="w-full rounded-lg border border-border p-3 text-left text-sm transition hover:border-primary" onClick={() => ask(item.question)}>
                <span className="line-clamp-2 font-semibold text-text">{item.question}</span>
                <span className="mt-1 block text-xs text-slate-500">{new Date(item.createdAt).toLocaleString()}</span>
              </button>
            ))}
          </div>
        </section>
      </aside>

      <section className="card flex min-h-[680px] flex-col overflow-hidden">
        <div className="border-b border-border p-5">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div>
              <p className="text-sm font-semibold uppercase tracking-wide text-primary">AI Knowledge Assistant</p>
              <h1 className="mt-1 text-2xl font-bold text-navy">Grounded document chat</h1>
            </div>
            <div className="flex flex-wrap gap-2">
              {examples.slice(0, 2).map((example) => (
                <button key={example} className="btn-secondary py-1.5 text-xs" onClick={() => ask(example)}>
                  {example}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto bg-slate-50 p-4 sm:p-6">
          {messages.length === 0 ? (
            <EmptyState title="No chat yet" description="Ask a question and the assistant will answer only from retrieved document content." />
          ) : (
            <div className="space-y-5">
              {messages.map((message) => (
                <div key={message.id} className={`flex gap-3 ${message.role === "user" ? "justify-end" : "justify-start"}`}>
                  {message.role === "assistant" ? (
                    <div className="mt-1 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary text-white">
                      <Bot className="h-5 w-5" />
                    </div>
                  ) : null}
                  <div className={`max-w-3xl rounded-lg border p-4 shadow-sm ${message.role === "user" ? "border-primary bg-primary text-white" : "border-border bg-white text-text"}`}>
                    <p className="whitespace-pre-wrap text-sm leading-7">{message.content}</p>
                    {message.role === "assistant" ? (
                      <div className="mt-4 border-t border-border pt-3">
                        <div className="mb-3 flex flex-wrap items-center gap-2">
                          <span className="rounded-full bg-accent/10 px-3 py-1 text-xs font-bold text-teal-700">
                            Confidence {Math.round((message.confidenceScore ?? 0) * 100)}%
                          </span>
                          <button className="rounded-lg p-2 text-slate-500 hover:bg-slate-100" onClick={() => copyResponse(message.content)} aria-label="Copy response">
                            <Clipboard className="h-4 w-4" />
                          </button>
                          <button className="rounded-lg p-2 text-slate-500 hover:bg-slate-100" onClick={() => ask(lastQuestion)} aria-label="Regenerate response">
                            <RefreshCcw className="h-4 w-4" />
                          </button>
                        </div>
                        {message.sources?.length ? (
                          <div className="space-y-2">
                            {message.sources.map((source) => (
                              <Link key={source.chunkId} to={`/library/${source.documentId}`} className="block rounded-lg bg-slate-50 p-3 text-xs text-slate-600 hover:bg-slate-100">
                                <span className="font-bold text-text">{source.documentName}</span> · Chunk {source.chunkIndex + 1} · {(source.similarityScore * 100).toFixed(1)}%
                              </Link>
                            ))}
                          </div>
                        ) : null}
                      </div>
                    ) : null}
                  </div>
                  {message.role === "user" ? (
                    <div className="mt-1 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-navy text-white">
                      <UserRound className="h-5 w-5" />
                    </div>
                  ) : null}
                </div>
              ))}
              {chatMutation.isPending ? <div className="text-sm font-semibold text-slate-500">Reading, retrieving, and generating...</div> : null}
              <div ref={endRef} />
            </div>
          )}
        </div>

        <form className="border-t border-border bg-white p-4" onSubmit={onSubmit}>
          <div className="flex gap-3">
            <input className="input" value={question} onChange={(event) => setQuestion(event.target.value)} placeholder="Ask a question from uploaded knowledge" />
            <button className="btn-primary px-4" disabled={chatMutation.isPending}>
              <Send className="h-4 w-4" />
              Ask
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
