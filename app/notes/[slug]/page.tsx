import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { notes } from "@/lib/notes";
import { site } from "@/lib/site";

export function generateStaticParams() {
  return notes.map((note) => ({ slug: note.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const note = notes.find((item) => item.slug === slug);
  if (!note) return {};
  return {
    title: note.title,
    description: note.summary,
    alternates: { canonical: `/notes/${note.slug}` },
    openGraph: { type: "article", title: note.title, description: note.summary, url: `/notes/${note.slug}`, images: ["/opengraph-image"] },
  };
}

export default async function NotePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const note = notes.find((item) => item.slug === slug);
  if (!note) notFound();
  return (
    <article className="wrap max-w-3xl! py-12 sm:py-16">
      <p className="text-sm text-muted">
        <Link href="/notes" className="hover:text-accent">
          Field notes
        </Link>{" "}
        · {note.date}
      </p>
      <h1 className="h1 mt-4">
        {note.title}
      </h1>
      <div className="mt-8 space-y-5 text-lg">
        {note.paragraphs.map((paragraph) => (
          <p key={paragraph.slice(0, 40)}>{paragraph}</p>
        ))}
      </div>
      <p className="mt-12 border-t border-line pt-8 text-muted">
        From the{" "}
        <Link href={site.caseStudy} className="font-medium text-accent">
          Telecom Ticket Triage Agent case study
        </Link>{" "}
        — a simulated engagement on synthetic data, with the limits stated in full.{" "}
        <Link href="/notes" className="font-medium text-accent">
          More field notes
        </Link>
        .
      </p>
    </article>
  );
}
