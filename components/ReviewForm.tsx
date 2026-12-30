"use client";

import { Star, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { MAX_EMAIL_CHARS, MAX_FIELD_CHARS, MAX_REVIEW_CHARS, MIN_REVIEW_CHARS } from "@/lib/review-limits";

const THANKS = "Thanks. Your review will appear once Ufedo has approved it.";

export default function ReviewForm({ autoOpen = false }: { autoOpen?: boolean }) {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    if (autoOpen) dialog.current?.showModal();
  }, [autoOpen]);
  const [rating, setRating] = useState(0);
  const [text, setText] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const form = new FormData(event.currentTarget);
    setError("");
    setBusy(true);
    try {
      const response = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...Object.fromEntries(form), rating, consent: form.has("consent") }),
      });
      if (!response.ok) {
        const { error } = await response.json();
        setError(error);
        return;
      }
      setSent(true);
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <button type="button" onClick={() => dialog.current?.showModal()} className="btn btn-primary">
        Leave a review
      </button>

      <dialog
        ref={dialog}
        aria-labelledby="review-title"
        className="m-auto max-h-[calc(100dvh-1rem)] w-[min(34rem,calc(100%-1rem))] overflow-y-auto rounded-[17px] border border-line bg-bg p-5 text-fg backdrop:bg-black/60 sm:p-8"
      >
        <div className="flex items-start justify-between gap-4">
          <h3 id="review-title" className="font-display text-3xl font-semibold tracking-[-0.02em]">
            Leave a review
          </h3>
          <button
            type="button"
            onClick={() => dialog.current?.close()}
            aria-label="Close review form"
            className="flex h-11 w-11 shrink-0 items-center justify-center"
          >
            <X size={18} aria-hidden="true" />
          </button>
        </div>

        {/* The live region stays mounted so screen readers announce the message. */}
        <p role="status" className={sent ? "mt-4" : ""}>
          {sent && THANKS}
        </p>

        {!sent && (
          <form onSubmit={submit} className="space-y-4">
            <label className="block text-sm font-semibold">
              Name
              <input name="name" required maxLength={MAX_FIELD_CHARS} autoComplete="name" className="field" />
            </label>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block text-sm font-semibold">
                Role <span className="font-normal text-muted">(optional)</span>
                <input name="role" maxLength={MAX_FIELD_CHARS} autoComplete="organization-title" className="field" />
              </label>
              <label className="block text-sm font-semibold">
                Company <span className="font-normal text-muted">(optional)</span>
                <input name="company" maxLength={MAX_FIELD_CHARS} autoComplete="organization" className="field" />
              </label>
            </div>
            <label className="block text-sm font-semibold">
              Email <span className="font-normal text-muted">(never shown publicly)</span>
              <input
                name="email"
                type="email"
                required
                maxLength={MAX_EMAIL_CHARS}
                autoComplete="email"
                className="field"
              />
            </label>

            <fieldset>
              <legend className="text-sm font-semibold">Rating</legend>
              <div className="flex">
                {[1, 2, 3, 4, 5].map((star) => (
                  <label key={star} className="relative cursor-pointer">
                    <input
                      type="radio"
                      name="stars"
                      value={star}
                      required
                      checked={rating === star}
                      onChange={() => setRating(star)}
                      className="peer sr-only"
                    />
                    <span className="flex h-11 w-11 items-center justify-center rounded-full peer-focus-visible:outline-2 peer-focus-visible:outline-accent">
                      <Star
                        size={28}
                        aria-hidden="true"
                        className={star <= rating ? "fill-accent text-accent" : "text-muted"}
                      />
                    </span>
                    <span className="sr-only">{star === 1 ? "1 star" : `${star} stars`}</span>
                  </label>
                ))}
              </div>
            </fieldset>

            <div>
              <label htmlFor="review-text" className="block text-sm font-semibold">
                Your review
              </label>
              <textarea
                id="review-text"
                name="text"
                required
                minLength={MIN_REVIEW_CHARS}
                maxLength={MAX_REVIEW_CHARS}
                rows={5}
                value={text}
                onChange={(event) => setText(event.target.value)}
                aria-describedby="review-count"
                className="field"
              />
              <p id="review-count" className="mt-1 text-xs text-muted">
                {text.length}/{MAX_REVIEW_CHARS} characters, at least {MIN_REVIEW_CHARS}
              </p>
            </div>

            {/* Honeypot: hidden from people, filled in by bots. */}
            <div aria-hidden="true" className="hidden">
              <label>
                Leave this empty
                <input name="leave_blank" tabIndex={-1} autoComplete="off" />
              </label>
            </div>

            <label className="flex items-start gap-3 text-sm">
              <input name="consent" type="checkbox" required className="mt-0.5 h-5 w-5 shrink-0 accent-accent" />
              I agree this review can be shown publicly on ufedoaudu.dev
            </label>

            <p role="alert" className="text-sm font-semibold empty:hidden">
              {error}
            </p>
            <button type="submit" disabled={busy} className="btn btn-primary disabled:opacity-50">
              {busy ? "Sending…" : "Send review"}
            </button>
          </form>
        )}
      </dialog>
    </>
  );
}
