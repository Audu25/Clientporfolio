"use client";

import { X } from "lucide-react";
import { Fragment, useEffect, useRef, useState } from "react";
import { MAX_HISTORY, MAX_MESSAGE_CHARS, MAX_QUESTIONS_PER_DAY } from "@/lib/chat-limits";
import { site } from "@/lib/site";

type Message = { role: "user" | "assistant"; content: string };

const suggestions = ["What has Ufedo built?", "Is he a fit for an FDE role?", "Can I book a call?"];

// Turns URLs and email addresses in a reply into links.
function linkify(text: string) {
  return text.split(/(https?:\/\/[^\s<>()]+[^\s<>().,;:!?'"]|[\w.+-]+@[\w-]+(?:\.[\w-]+)+)/g).map((part, index) => {
    if (index % 2 === 0) return <Fragment key={index}>{part}</Fragment>;
    const web = part.startsWith("http");
    return (
      <a
        key={index}
        href={web ? part : `mailto:${part}`}
        className="link break-all"
        {...(web && { target: "_blank", rel: "noopener noreferrer" })}
      >
        {part === site.calendly ? "Book a call" : part}
      </a>
    );
  });
}

export default function ChatPanel({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const log = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (open) input.current?.focus();
  }, [open]);

  useEffect(() => {
    log.current?.scrollTo({ top: log.current.scrollHeight });
  }, [messages, open]);

  async function ask(question: string) {
    const content = question.trim().slice(0, MAX_MESSAGE_CHARS);
    if (!content || busy) return;

    const history: Message[] = [...messages, { role: "user", content }];
    setMessages([...history, { role: "assistant", content: "" }]);
    setDraft("");
    setBusy(true);

    const show = (reply: string) => setMessages([...history, { role: "assistant", content: reply }]);
    try {
      // MAX_HISTORY is odd, so the slice always starts with a question.
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: history.slice(-MAX_HISTORY).map((m) => ({ ...m, content: m.content.slice(0, 4000) })),
        }),
      });
      if (!response.ok || !response.body) {
        const { error } = await response.json();
        throw new Error(error);
      }
      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let reply = "";
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        reply += decoder.decode(value, { stream: true });
        show(reply);
      }
      if (!reply) throw new Error();
    } catch (error) {
      const message = error instanceof Error && error.message.includes(site.email) ? error.message : null;
      show(message ?? `Something went wrong. Please try again or email ${site.email}.`);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div
      role="dialog"
      aria-label="Ask about Ufedo"
      hidden={!open}
      onKeyDown={(event) => event.key === "Escape" && onClose()}
      className="fixed inset-x-2 bottom-20 z-50 flex h-[min(34rem,calc(100dvh-6rem))] flex-col overflow-hidden rounded-[17px] border border-line bg-bg shadow-2xl sm:left-auto sm:right-4 sm:w-96"
    >
      <div className="flex items-center justify-between border-b border-line bg-panel py-1 pl-4 pr-1">
        <p className="font-display text-lg font-semibold tracking-[-0.02em]">Ask about Ufedo</p>
        <button type="button" onClick={onClose} aria-label="Close chat" className="flex h-11 w-11 items-center justify-center">
          <X size={18} aria-hidden="true" />
        </button>
      </div>

      <div ref={log} role="log" aria-live="polite" aria-busy={busy} className="flex-1 space-y-3 overflow-y-auto p-4 text-sm">
        <p className="text-muted">
          I&apos;m an AI assistant answering from facts Ufedo has provided. I can make mistakes, so check anything
          important with him. Please don&apos;t share personal or confidential information.
        </p>
        {messages.length === 0 && (
          <ul className="flex flex-wrap gap-2">
            {suggestions.map((suggestion) => (
              <li key={suggestion}>
                <button type="button" onClick={() => ask(suggestion)} className="btn">
                  {suggestion}
                </button>
              </li>
            ))}
          </ul>
        )}
        {messages.map((message, index) => (
          <p
            key={index}
            className={`w-fit max-w-[90%] whitespace-pre-wrap break-words rounded-xl px-3 py-2 ${
              message.role === "user" ? "ml-auto bg-accent text-on-accent" : "border border-line bg-panel"
            }`}
          >
            <span className="sr-only">{message.role === "user" ? "You: " : "Assistant: "}</span>
            {message.content ? linkify(message.content) : "Thinking…"}
          </p>
        ))}
      </div>

      <form
        onSubmit={(event) => {
          event.preventDefault();
          ask(draft);
        }}
        className="border-t border-line p-3"
      >
        <div className="flex gap-2">
          <input
            ref={input}
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            maxLength={MAX_MESSAGE_CHARS}
            aria-label="Your question"
            placeholder="Ask a question"
            // 16px text stops iOS zooming in on focus.
            className="min-h-11 min-w-0 flex-1 rounded-full border border-fg/40 bg-bg px-4 text-base"
          />
          <button type="submit" disabled={busy || !draft.trim()} className="btn btn-primary disabled:opacity-50">
            Send
          </button>
        </div>
        <p className="mt-2 text-xs text-muted">
          {draft.length}/{MAX_MESSAGE_CHARS} characters · up to {MAX_QUESTIONS_PER_DAY} questions a day
        </p>
      </form>
    </div>
  );
}
