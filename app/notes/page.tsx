import type { Metadata } from "next";
import Link from "next/link";
import { notes } from "@/lib/notes";

export const metadata: Metadata = {
  title: "Field notes",
  description:
    "Short notes on deploying AI with customers: deterministic guards, honest evaluation, and rollout gates.",
  alternates: { canonical: "/notes" },
  openGraph: {
    type: "website",
    title: "Field notes",
    description: "Short notes on deploying AI with customers.",
    url: "/notes",
    images: ["/opengraph-image"],
  },
};

export default function NotesIndex() {
  return (
    <section className="wrap max-w-3xl! py-12 sm:py-16">
      <h1 className="h1">Field notes</h1>
      <p className="mt-5 max-w-2xl text-muted">
        Short, practical notes from building and deploying AI with customer teams — what I
        measured, what I got wrong, and what I would do again.
      </p>
      <div className="mt-10 grid gap-8">
        {notes.map((note) => (
          <article key={note.slug} className="border-t border-line pt-8">
            <p className="text-sm text-muted">{note.date}</p>
            <h2 className="h3 mt-2">
              <Link href={`/notes/${note.slug}`} className="hover:text-accent">
                {note.title}
              </Link>
            </h2>
            <p className="mt-3 max-w-3xl text-muted">{note.summary}</p>
            <p className="mt-4">
              <Link href={`/notes/${note.slug}`} className="font-medium text-accent">
                Read the note
              </Link>
            </p>
          </article>
        ))}
      </div>
    </section>
  );
}
