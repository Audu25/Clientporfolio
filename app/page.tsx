import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import FlowDiagram from "@/components/FlowDiagram";
import RepoProof from "@/components/RepoProof";
import Reviews from "@/components/Reviews";
import { customerStory, isComplete } from "@/lib/customer-story";
import { askFlow, platformFlow } from "@/lib/flows";
import { readProfile } from "@/lib/profile";
import { askProof, platformProof, triageProof } from "@/lib/proof";
import { headlineRun, headlineStats, llm } from "@/lib/triage-eval";
import { notes } from "@/lib/notes";
import { site } from "@/lib/site";

export const metadata: Metadata = { alternates: { canonical: "/" } };

const proof = [
  // TODO(Ufedo): for each figure, add how it was measured: what "before" was, over what period, and
  // who measured it. For 70%, also say what counted as an active user. Then add it to `context`.
  {
    figure: "25%",
    text: "less time on targeted tasks, with AI agents and automations in production",
    context: "Comcast, role began Oct 2025",
  },
  {
    figure: "70%",
    text: "active adoption within 6 weeks of launch",
    context: "Comcast, role began Oct 2025",
  },
  {
    figure: "30%",
    text: "less time on targeted tasks, with AI tools and automations in production",
    context: "HelloFresh, Nov 2024 – Oct 2025",
  },
];

const roles = [
  {
    company: "Comcast",
    title: "Forward Deployed Engineer",
    dates: "Oct 2025 – present",
    points: [
      "Cut time on targeted tasks by 25% with AI agents and automations, taken from prototype to production and connected to ticketing, CRM and network data systems.",
      "Reached 70% active adoption within 6 weeks of launch, through discovery workshops, demos and onboarding with customer care, field operations and network support.",
      "Own production support: 500 AI outputs reviewed a week, plus monitoring, incident response and blameless postmortems.",
    ],
  },
  {
    company: "HelloFresh",
    title: "Forward Deployed Engineer",
    dates: "Nov 2024 – Oct 2025",
    points: [
      "Saved 30% of the time spent on targeted tasks, with AI tools for operations, supply chain and customer care, connected to internal systems through APIs and AWS.",
      "Took active adoption to 75% within 8 weeks of launch by leading demos and onboarding, then acting on the feedback.",
      "Reduced repeat incidents by 20% while owning production support for the tools I shipped.",
    ],
  },
  {
    company: "eHealth4everyone",
    title: "AI Engineer",
    dates: "Jan 2019 – Aug 2023",
    points: [
      "Put models into production as Docker-based APIs on AWS, feeding public health programme apps relied on by 2,000+ people.",
      "Made training data 40% faster to prepare by automating collection, cleaning and labelling in Python.",
      "Lifted model accuracy by 15% before each release by testing on real field data, then watched live models for drift.",
    ],
  },
];

const steps = [
  {
    name: "Discover",
    text: "Sit with the people doing the work. Follow one real case end to end and find the step that costs the most.",
    output: "A one-page brief: problem, current process, baseline.",
  },
  {
    name: "Scope",
    text: "Agree what success means in numbers, what is in the first version and what is deliberately left out.",
    output: "Success metrics and an out-of-scope list.",
  },
  {
    name: "Build",
    text: "Make the smallest version that can be tested, then feed it the messiest input I can find.",
    output: "A working demo and a test set of hard cases.",
  },
  {
    name: "Ship",
    text: "Put it in front of users with a human fallback for anything the system is unsure about.",
    output: "A release, a runbook and a way to roll back.",
  },
  {
    name: "Measure",
    text: "Compare against the baseline, read the failures one by one and decide what to fix next.",
    output: "Results against the agreed metrics, including misses.",
  },
];

// Evidence-linked capabilities: every claim points at where it was proved, not a tool list.
const capabilities = [
  {
    name: "AI agents and evaluation",
    evidence:
      "Claude agent with tool use and structured outputs, safety guards in code, a human-review queue and a fixed 113-ticket test set.",
    href: site.caseStudy,
    link: "See the triage case study",
  },
  {
    name: "Customer discovery and delivery",
    evidence:
      "Discovery workshops, demos and onboarding behind 70% adoption in 6 weeks at Comcast and 75% in 8 weeks at HelloFresh.",
    href: "#experience",
    link: "See experience",
  },
  {
    name: "Python services and APIs",
    evidence:
      "FastAPI triage service with audit logging and personal data redaction; Docker-based model APIs on AWS at eHealth4everyone.",
    href: site.caseStudy,
    link: "See the triage case study",
  },
  {
    name: "Kubernetes and platform engineering",
    evidence:
      "Certified Kubernetes Administrator; an internal developer platform with 188 admission policy tests and a rollback drill in CI.",
    href: site.platformStudy,
    link: "See the platform case study",
  },
  {
    name: "Cloud architecture",
    evidence:
      "AWS Certified Solutions Architect – Associate; production AI and data solutions on AWS and Azure.",
    href: "#experience",
    link: "See experience",
  },
  {
    name: "Observability and production support",
    evidence:
      "500 AI outputs reviewed a week at Comcast and repeat incidents down 20% at HelloFresh; Prometheus and Grafana for the triage service.",
    href: "#experience",
    link: "See experience",
  },
];

// From the repository's README and docs/validation.md.
const platformStats = [
  { figure: "188", label: "admission policy tests" },
  { figure: "19 / 19", label: "known violations refused" },
  { figure: "10", label: "design decision records" },
];

const card = "grid gap-8 rounded-[17px] border border-line bg-panel p-6 sm:p-10 lg:grid-cols-[1.3fr_1fr]";
const cardTitle = "font-display text-3xl font-medium uppercase leading-tight sm:text-4xl";
const cardTag = "mt-3 text-sm font-semibold uppercase tracking-wide text-muted";

// Drafts show in `npm run dev` only.
const showStory = isComplete(customerStory) || process.env.NODE_ENV === "development";

export default function Home() {
  return (
    <>
      <section className="wrap grid items-center gap-12 py-12 sm:py-20 md:grid-cols-[1.7fr_1fr]">
        <div>
          <p className="text-muted">{site.name}, London</p>
          <h1 className="mt-3 font-display text-5xl font-medium uppercase leading-[1.05] sm:text-6xl lg:text-7xl">
            Forward Deployed <span className="block text-accent">AI Engineer</span>
          </h1>
          <p className="mt-5 max-w-xl text-lg sm:text-xl">{site.pitch}</p>
          <p className="mt-4 font-medium">
            Open to Forward Deployed AI Engineer roles — London / remote.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-x-3 gap-y-3 sm:gap-x-5">
            <Link href={site.caseStudy} className="btn btn-primary">
              Read the case study
            </Link>
            <a href={`mailto:${site.email}`} className="font-medium hover:text-accent">
              Email
            </a>
            <a href={site.linkedin} className="font-medium hover:text-accent" target="_blank" rel="noopener noreferrer">
              LinkedIn
            </a>
            <a href={site.cv} className="font-medium hover:text-accent" download="Ufedo-Audu-CV.pdf">
              CV
            </a>
          </div>
        </div>
        <div className="relative mx-auto w-full max-w-[320px]">
          <Image
            src="/images/portrait.jpg"
            alt="Portrait of Ufedo Audu"
            width={880}
            height={1320}
            sizes="(max-width: 768px) 320px, 340px"
            loading="eager"
            fetchPriority="high"
            className="aspect-[4/5] w-full rounded-[17px] object-cover"
          />
        </div>
      </section>

      <section aria-label="Employers and credentials" className="border-t border-line">
        <div className="wrap flex flex-wrap items-baseline gap-x-6 gap-y-2 py-6">
          <p className="font-display text-lg uppercase tracking-wide">
            Comcast <span className="text-muted">·</span> HelloFresh{" "}
            <span className="text-muted">·</span> eHealth4everyone
          </p>
          <p className="text-sm text-muted">
            AWS Solutions Architect – Associate · CKA · MSc Information Technology, University of Derby
          </p>
        </div>
      </section>

      <section aria-label="Key results" className="border-y border-line bg-panel">
        <dl className="wrap grid gap-8 py-10 sm:grid-cols-3">
          {proof.map((item) => (
            <div key={item.figure} className="flex flex-col-reverse justify-end">
              <dt className="mt-1">
                {item.text}
                <span className="mt-1 block text-sm text-muted">{item.context}</span>
              </dt>
              <dd className="font-display text-5xl text-accent">{item.figure}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section id="work" className="wrap py-20">
        <h2 className="h2">Selected work</h2>
        <div className="mt-10 grid gap-8">
          <article className={card}>
            <div>
              <h3 className={cardTitle}>Telecom Ticket Triage Agent</h3>
              <p className={cardTag}>Simulated engagement · synthetic data</p>
              <p className="mt-4">
                Puts real outages ahead of password resets: the {llm ? "Claude agent" : "first model"}{" "}
                caught {headlineRun.outage_recall_pct}% of outages in a {headlineRun.tickets}-ticket
                test, and tickets it is unsure about go to a person.
              </p>
              <dl className="mt-6 grid grid-cols-3 gap-4">
                {headlineStats.slice(0, 3).map((stat) => (
                  <div key={stat.label} className="flex flex-col-reverse justify-end">
                    <dt className="mt-1 text-sm text-muted">{stat.label}</dt>
                    <dd className="font-display text-3xl text-accent sm:text-4xl">{stat.figure}</dd>
                  </div>
                ))}
              </dl>
              <div className="my-7 flex flex-wrap gap-3">
                <Link href={site.caseStudy} className="btn btn-primary">
                  Try it and read the case study
                </Link>
                <a href={site.repo} className="btn" target="_blank" rel="noopener noreferrer">
                  View the code
                </a>
              </div>
              <RepoProof proof={triageProof} />
            </div>
            <figure className="self-center">
              <Image
                src="/images/triage/console-preview.svg"
                alt="Operations console showing ticket counts, decisions by category, evaluation results and an audit trail. Labelled local demo, synthetic load."
                width={1600}
                height={1000}
                sizes="(max-width: 1024px) 90vw, 560px"
                className="h-auto w-full rounded-xl border border-line"
              />
              <figcaption className="mt-3 text-sm text-muted">
                The operations console, running locally on synthetic tickets.
              </figcaption>
            </figure>
          </article>

          <article className={card}>
            <div>
              <h3 className={cardTitle}>Platform Engineering IDP</h3>
              <p className={cardTag}>Personal project · tested in CI, not deployed to AWS</p>
              <p className="mt-4">
                A developer fills in one form and gets a repository, a pipeline and a deployment, on
                a platform that refuses unsafe releases and can roll back a bad one.
              </p>
              <dl className="mt-6 grid grid-cols-3 gap-4">
                {platformStats.map((stat) => (
                  <div key={stat.label} className="flex flex-col-reverse justify-end">
                    <dt className="mt-1 text-sm text-muted">{stat.label}</dt>
                    <dd className="font-display text-3xl text-accent sm:text-4xl">{stat.figure}</dd>
                  </div>
                ))}
              </dl>
              <div className="my-7 flex flex-wrap gap-3">
                <Link href={site.platformStudy} className="btn btn-primary">
                  Read the case study
                </Link>
                <a href={site.platformRepo} className="btn" target="_blank" rel="noopener noreferrer">
                  View the code
                </a>
              </div>
              <RepoProof proof={platformProof} />
            </div>
            <div className="self-center">
              <FlowDiagram flow={platformFlow} id="home-platform" />
            </div>
          </article>

          <article className={card}>
            <div>
              <h3 className={cardTitle}>Ask about Ufedo</h3>
              {!readProfile().live && <p className={cardTag}>Built, switched off pending facts approval</p>}
              <p className="mt-4">
                An assistant for recruiters that answers only from facts I have approved, and says
                &ldquo;I don&apos;t know&rdquo; instead of guessing.
              </p>
              <div className="my-7 flex flex-wrap gap-3">
                <Link href={site.askStudy} className="btn btn-primary">
                  Read the case study
                </Link>
                <a href={site.siteRepo} className="btn" target="_blank" rel="noopener noreferrer">
                  View the code
                </a>
              </div>
              <RepoProof proof={askProof} />
            </div>
            <div className="self-center">
              <FlowDiagram flow={askFlow} id="home-ask" />
            </div>
          </article>
        </div>
      </section>

      <Reviews />

      <section id="experience" className="border-t border-line">
        <div className="wrap py-20">
          <h2 className="h2">Experience</h2>
          <p className="mt-5 max-w-2xl text-muted">
            From discovery with the people doing the work to rollout, adoption and live support.
          </p>
          <ol className="mt-10">
            {roles.map((role) => (
              <li key={role.company} className="grid gap-4 border-t border-line py-8 md:grid-cols-[1fr_2fr]">
                <div>
                  <h3 className="h3">{role.company}</h3>
                  <p className="font-medium">{role.title}</p>
                  <p className="text-sm text-muted">{role.dates}</p>
                </div>
                <ul className="list-disc space-y-2 pl-5 marker:text-accent">
                  {role.points.map((point) => (
                    <li key={point}>{point}</li>
                  ))}
                </ul>
              </li>
            ))}
          </ol>
          {showStory && (
            <div className="border-t border-line py-10">
              <h3 className="h3">How I work with customers</h3>
              <dl className="mt-6 grid gap-6 sm:grid-cols-2">
                {customerStory.map((part) => (
                  <div key={part.heading} className="border-t-[3px] border-accent pt-4">
                    <dt className="font-semibold">{part.heading}</dt>
                    <dd className="mt-1">{part.text}</dd>
                  </div>
                ))}
              </dl>
            </div>
          )}
          <p className="border-t border-line pt-8 text-sm text-muted">
            MSc Information Technology, University of Derby · BTech Mathematics &amp; Statistics,
            FUT Minna · AWS Solutions Architect – Associate · Certified Kubernetes Administrator (CKA)
          </p>
        </div>
      </section>

      <section id="how-i-work" className="border-t border-line bg-panel">
        <div className="wrap py-20">
          <h2 className="h2">How I work</h2>
          <ol className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-5 lg:gap-5">
            {steps.map((step, index) => (
              <li key={step.name} className="flex flex-col border-t-[3px] border-accent pt-4">
                <h3 className="h3">
                  {index + 1}. {step.name}
                </h3>
                <p className="mt-3 text-sm">{step.text}</p>
                <p className="mt-4 text-sm text-muted">
                  <span className="font-semibold">Output:</span> {step.output}
                </p>
              </li>
            ))}
          </ol>
          <h3 className="h3 mt-16">Capabilities, with evidence</h3>
          <dl className="mt-6 grid gap-6 sm:grid-cols-2">
            {capabilities.map((capability) => (
              <div key={capability.name} className="border-t border-line pt-4">
                <dt className="font-semibold">{capability.name}</dt>
                <dd className="mt-1 text-sm text-muted">
                  {capability.evidence}{" "}
                  {capability.href.startsWith("http") ? (
                    <a href={capability.href} className="font-medium text-accent" target="_blank" rel="noopener noreferrer">
                      {capability.link}
                    </a>
                  ) : (
                    <Link href={capability.href} className="font-medium text-accent">
                      {capability.link}
                    </Link>
                  )}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section id="notes" className="border-t border-line">
        <div className="wrap py-20">
          <h2 className="h2">Field notes</h2>
          <p className="mt-5 max-w-2xl text-muted">
            Short notes on deploying AI with customers — guards, honest evaluation, and rollout
            gates.
          </p>
          <div className="mt-10 grid gap-8 sm:grid-cols-3">
            {notes.map((note) => (
              <article key={note.slug} className="border-t-[3px] border-accent pt-4">
                <p className="text-sm text-muted">{note.date}</p>
                <h3 className="h3 mt-2">
                  <Link href={`/notes/${note.slug}`} className="hover:text-accent">
                    {note.title}
                  </Link>
                </h3>
                <p className="mt-3 text-sm text-muted">{note.summary}</p>
              </article>
            ))}
          </div>
          <p className="mt-8">
            <Link href="/notes" className="font-medium text-accent">
              All field notes
            </Link>
          </p>
        </div>
      </section>
    </>
  );
}
