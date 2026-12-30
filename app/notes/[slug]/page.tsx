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
    openGraph: { type: "article", title: note.title, description: note.summary },
  };
}

export default async function NotePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const note = notes.find((item) => item.slug === slug);
  if (!note) notFound();
  return (
    <article className="wrap py-20">
      <p className="text-sm text-muted">
        <Link href="/notes" className="hover:text-accent">
          Field notes
        </Link>{" "}
        · {note.date}
      </p>
      <h1 className="mt-4 max-w-3xl font-display text-[clamp(2rem,1.6rem+2vw,3rem)] font-semibold leading-[1.08] tracking-[-0.03em]">
        {note.title}
      </h1>
      <div className="mt-8 max-w-3xl space-y-5 text-lg">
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
