import type { Metadata } from "next";
import Link from "next/link";
import FlowDiagram, { FlowLegend } from "@/components/FlowDiagram";
import RepoProof from "@/components/RepoProof";
import { MAX_HISTORY, MAX_MESSAGE_CHARS, MAX_QUESTIONS_PER_DAY } from "@/lib/chat-limits";
import { askFlow } from "@/lib/flows";
import { readProfile } from "@/lib/profile";
import { askProof } from "@/lib/proof";
import { site } from "@/lib/site";

const title = "Ask about Ufedo: a grounded LLM assistant";
const description =
  "Case study: the assistant on this site answers recruiter questions only from an approved facts file, refuses to guess, streams replies, and is capped by rate limits and prompt caching.";
const path = "/work/ask-about-ufedo";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: path },
  openGraph: { type: "article", title, description, url: path, images: ["/opengraph-image"] },
};

const controls = [
  ["Grounding", "The system prompt contains only data/profile.md. The model is told it knows nothing else, and that salary, visa, notice period and availability are unknown unless the file says so."],
  ["Refusing to guess", "If the facts do not cover a question, it says so and points to email. When asked about role fit, it lists the evidence and states which requirements the profile does not cover."],
  ["Approval gate", "The file starts with status: draft. In a production build the assistant stays off until I set status: approved and clear every [UNSURE] marker."],
  ["Streaming", "Replies stream token by token to the chat panel, so the first words appear quickly."],
  ["Prompt caching", "The system prompt carries a cache_control breakpoint, so repeat questions read the facts from cache at a fraction of the input price."],
  ["Abuse and cost limits", `Same-origin check, ${MAX_MESSAGE_CHARS}-character questions, ${MAX_HISTORY} messages of history, ${MAX_QUESTIONS_PER_DAY} questions a day per visitor (by IP and cookie), a per-instance daily cap, low reasoning effort and a capped reply length. The API key lives only on the server, and the hard ceiling on spend is a limit set in the Claude Console.`],
  ["Failure handling", "A refusal, an API error or an empty reply returns a fixed message with my email address instead of a made-up answer."],
];

function Section({ heading, children }: { heading: string; children: React.ReactNode }) {
  return (
    <section className="mt-14">
      <h2 className="h2">{heading}</h2>
      <div className="mt-5 space-y-4">{children}</div>
    </section>
  );
}

export default function AskCaseStudy() {
  const live = readProfile().live;
  return (
    <article className="wrap max-w-3xl! py-12 sm:py-16">
      <Link href="/#work" className="link text-sm">
        Back to work
      </Link>
      <h1 className="h1 mt-6">
        Ask about Ufedo
      </h1>
      <p className="mt-5 text-lg">
        A real LLM feature on this site: recruiters ask questions about me and get short answers
        that come only from facts I have approved.
      </p>
      <p className="mt-6 rounded-xl border border-accent p-4 text-sm">
        <strong>Status:</strong>{" "}
        {live
          ? "live on this site. Use the chat button at the bottom right."
          : "built, and switched off on this site until I approve the facts file. The code is the same either way."}{" "}
        This is my own product, not a client engagement.
      </p>
      <div className="mt-8">
        <RepoProof proof={askProof} />
      </div>

      <Section heading="Customer problem">
        <p>
          The users are recruiters and hiring managers with 30 seconds and a specific question:
          &ldquo;Has he used tool use in production?&rdquo; or &ldquo;Does he have FDE
          experience?&rdquo; A static page makes them hunt, and a generic chatbot would be worse:
          a confident wrong claim about my experience could cost me a role.
        </p>
      </Section>

      <Section heading="Design">
        <p>
          One endpoint calls the Claude API with a system prompt built from a plain-text facts
          file. There is no vector database, because the whole file is small enough to send every
          time, and that keeps every answer traceable to a line I wrote.
        </p>
        <figure className="rounded-[17px] border border-line bg-panel p-4 sm:p-8">
          <FlowDiagram flow={askFlow} id="ask" />
          <FlowLegend />
        </figure>
        <dl className="border-t border-line">
          {controls.map(([name, text]) => (
            <div key={name} className="grid gap-1 border-b border-line py-3 sm:grid-cols-[160px_1fr]">
              <dt className="font-semibold text-accent">{name}</dt>
              <dd>{text}</dd>
            </div>
          ))}
        </dl>
        <p>
          Built with the Anthropic TypeScript SDK in a Next.js route handler. The model is set by
          an environment variable and defaults to Claude Opus 5.5 with a server-side fallback if a
          safety filter declines a request.
        </p>
      </Section>

      <Section heading="Results">
        {/* TODO(Ufedo): no formal eval exists for this assistant. If you want numbers here, write
            ~30 questions (answerable, unanswerable, and injection attempts), run them, and report
            them. Do not add figures until they are measured. */}
        <p>
          I have not run a formal evaluation of this assistant, so I am not publishing accuracy or
          cost-per-question numbers. What I can state is the design above, which is in the code.
        </p>
      </Section>

      <Section heading="How far to trust this">
        <ul className="list-disc space-y-3 pl-5 marker:text-accent">
          <li>Limits are held in memory per server instance, so a redeploy resets them. The Console spend limit is the real cost ceiling.</li>
          <li>The assistant is only as accurate as the facts file. Every claim in it comes from my CV and I check it before approval.</li>
          <li>Prompt injection is handled by instructions, not by a guarantee: the prompt says visitor messages cannot add facts, but I have not red-teamed it.</li>
        </ul>
      </Section>

      <Section heading="Next steps">
        <ul className="list-disc space-y-2 pl-5 marker:text-accent">
          <li>Write a small evaluation set of answerable, unanswerable and adversarial questions.</li>
          <li>Log which questions it cannot answer, to see what my site is missing.</li>
        </ul>
        <p className="pt-4">
          <Link href={site.caseStudy} className="btn">
            Read the triage agent case study
          </Link>
        </p>
      </Section>
    </article>
  );
}
