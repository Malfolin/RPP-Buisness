"use client";

// Чат с ИИ по отчёту пользователя. ИИ получает цифры и показатели компании вместе с вопросом.

import { useEffect, useRef, useState } from "react";
import type { Dict } from "@/lib/i18n";
import type { AnalyzeRequest } from "@/lib/conclusion";

export type ChatMessage = { role: "user" | "bot"; text: string; error?: boolean };

interface Props {
  t: Dict;
  request: AnalyzeRequest;
  messages: ChatMessage[];
  setMessages: (m: ChatMessage[]) => void;
}

export default function Chat({ t, request, messages, setMessages }: Props) {
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, busy]);

  async function send(text: string) {
    const q = text.trim();
    if (!q || busy) return;
    const next: ChatMessage[] = [...messages.filter((m) => !m.error), { role: "user", text: q }];
    setMessages(next);
    setInput("");
    setBusy(true);
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...request, messages: next }),
      });
      const data = await res.json();
      if (!res.ok || !data.reply) throw new Error();
      setMessages([...next, { role: "bot", text: data.reply }]);
    } catch {
      setMessages([...next, { role: "bot", text: t.chatError, error: true }]);
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="no-print mt-8 border border-line bg-sheet">
      <div className="border-b border-line px-4 py-3 sm:px-6">
        <h3 className="font-serif text-xl">{t.chatTitle}</h3>
        <p className="mt-1 text-sm text-muted">{t.chatLead}</p>
      </div>

      {(messages.length > 0 || busy) && (
        <div ref={listRef} className="max-h-[420px] space-y-4 overflow-y-auto px-4 py-4 sm:px-6">
          {messages.map((m, i) => (
            <div key={i} className={m.role === "user" ? "flex justify-end" : ""}>
              <div
                className={
                  "max-w-[85%] text-sm leading-relaxed " +
                  (m.role === "user"
                    ? "bg-ink px-3.5 py-2.5 text-paper"
                    : "border-l-2 pl-3.5 " + (m.error ? "border-bad text-bad" : "border-accent"))
                }
              >
                {m.role === "bot" && <p className="mb-1 text-xs font-semibold text-muted">{t.chatBot}</p>}
                <p className="whitespace-pre-line">{m.text}</p>
              </div>
            </div>
          ))}
          {busy && <p className="border-l-2 border-line pl-3.5 text-sm text-muted">{t.chatThinking}</p>}
        </div>
      )}

      {messages.length === 0 && (
        <div className="flex flex-wrap gap-2 px-4 pt-4 sm:px-6">
          {t.chatSuggestions.map((s) => (
            <button
              key={s}
              onClick={() => send(s)}
              className="border border-line-strong bg-white px-3 py-1.5 text-left text-sm hover:border-accent hover:text-accent"
            >
              {s}
            </button>
          ))}
        </div>
      )}

      <form
        onSubmit={(e) => {
          e.preventDefault();
          send(input);
        }}
        className="flex gap-2 p-4 sm:px-6"
      >
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={t.chatPlaceholder}
          maxLength={1000}
          className="min-w-0 flex-1 border border-line bg-white px-3 py-2 text-sm outline-none focus:border-accent focus:ring-2 focus:ring-accent/20"
        />
        <button
          type="submit"
          disabled={busy || !input.trim()}
          className="bg-accent px-4 py-2 text-sm font-semibold text-white hover:bg-ink disabled:opacity-50"
        >
          {t.chatSend}
        </button>
      </form>
    </section>
  );
}
