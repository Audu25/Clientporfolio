"use client";

import { useState } from "react";
import { MAX_TICKET_CHARS } from "@/lib/triage-limits";

type Result = {
  provider?: "claude" | "offline-baseline";
  category: string;
  priority: "urgent" | "normal";
  confidence: number;
  route_to: string;
  draft_reply: string;
  reasoning: string;
  kb_articles_used: string[];
  human_review: boolean;
  seconds: number;
};

const examples = [
  "whole street has no wifi since 8am, neighbours too",
  "u charged me 2x this month!!",
  "no internet at all, only my house, neighbour is fine",
  "locked out and the reset email never comes",
  "hello",
];

export default function TriageDemo() {
  const [ticket, setTicket] = useState("");
  const [result, setResult] = useState<Result | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function run(event: React.FormEvent) {
    event.preventDefault();
    if (busy || !ticket.trim()) return;
    setBusy(true);
    setError("");
    setResult(null);
    try {
      const response = await fetch("/api/triage", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ticket }),
      });
      const body = await response.json();
      if (!response.ok) setError(body.error ?? "Something went wrong. Please try again.");
      else setResult(body as Result);
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="rounded-[17px] border border-line bg-panel p-5 sm:p-7">
      <h2 className="h3">Try it</h2>
      <p className="mt-2 text-sm text-muted">
        Type a support ticket for a fictional internet provider. It sorts the ticket, applies the
        deterministic safety guards and drafts a reply. When an Anthropic API key is configured
        the Claude agent runs; otherwise the offline baseline provider runs — the result says
        which one you got. Limit: a few tickets a day per visitor.
      </p>
      <form onSubmit={run} className="mt-5">
        <label htmlFor="triage-ticket" className="block text-sm font-semibold">
          Customer ticket
        </label>
        <textarea
          id="triage-ticket"
          rows={3}
          maxLength={MAX_TICKET_CHARS}
          value={ticket}
          onChange={(event) => setTicket(event.target.value)}
          className="field"
        />
        <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label="Example tickets">
          {examples.map((example) => (
            <button
              key={example}
              type="button"
              onClick={() => setTicket(example)}
              className="min-h-11 rounded-full border border-line px-3 text-left text-sm hover:border-accent"
            >
              {example}
            </button>
          ))}
        </div>
        <button type="submit" disabled={busy || !ticket.trim()} className="btn btn-primary mt-5 disabled:opacity-50">
          {busy ? "Triaging…" : "Triage ticket"}
        </button>
      </form>

      <div aria-live="polite" className="mt-5">
        {error && <p className="font-semibold">{error}</p>}
        {result && (
          <div className="rounded-xl border border-line bg-bg p-4">
            <p className="mb-4 inline-block rounded-full border border-accent px-3 py-1 text-xs font-semibold uppercase tracking-wide">
              {result.provider === "claude"
                ? "Claude agent"
                : "Offline baseline demo — no API key configured"}
            </p>
            <dl className="grid gap-x-6 gap-y-3 sm:grid-cols-2">
              <Row label="Category" value={result.category} />
              <Row label="Priority" value={result.priority === "urgent" ? "URGENT: jumps the queue" : "Normal"} />
              <Row label="Confidence" value={`${Math.round(result.confidence * 100)}%`} />
              <Row label="Route to" value={result.route_to} />
            </dl>
            {result.human_review && (
              <p className="mt-4 rounded-lg border border-accent p-3 text-sm">
                Not sure enough to auto-route, so a person reviews this ticket and the reply stays general. That guard is code, whichever provider classified it.
              </p>
            )}
            <p className="mt-4 text-sm font-semibold">Why</p>
            <p className="text-sm">{result.reasoning}</p>
            <p className="mt-4 text-sm font-semibold">Draft reply (a support agent checks it before sending)</p>
            <p className="whitespace-pre-wrap text-sm">{result.draft_reply}</p>
            <p className="mt-4 text-xs text-muted">
              Knowledge base articles used: {result.kb_articles_used.join(", ") || "none"} ·{" "}
              {result.seconds.toFixed(1)}s
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-xs uppercase tracking-wide text-muted">{label}</dt>
      <dd className="font-semibold">{value}</dd>
    </div>
  );
}
