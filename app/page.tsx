import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import Reviews from "@/components/Reviews";
import { baseline, llm } from "@/lib/triage-eval";
import { notes } from "@/lib/notes";
import { site } from "@/lib/site";

export const metadata: Metadata = { alternates: { canonical: "/" } };

const proof = [
  {
    figure: "25%",
    text: "less time on targeted tasks at Comcast, across customer care, field operations and network support workflows",
  },
  {
    figure: "70%",
    text: "active adoption within 6 weeks of launch at Comcast, after discovery workshops, demos and onboarding",
  },
  {
    figure: "30%",
    text: "less time on targeted tasks at HelloFresh, across operations, supply chain and customer care workflows",
  },
];

const roles = [
  {
    company: "Comcast",
    title: "Forward Deployed Engineer",
    dates: "Oct 2025 – present",
    points: [
      "Partner with customer care, field operations and network support teams to scope projects with agreed success metrics.",
      "Built and shipped AI agents and automations from prototype to production, reducing time spent on targeted tasks by 25%.",
      "Integrated them with ticketing, CRM and network data systems through APIs and cloud services.",
      "Ran discovery workshops, demos and onboarding, reaching 70% active adoption within 6 weeks of launch.",
      "Own production support, reviewing 500 AI outputs a week alongside monitoring, incident response and postmortems.",
    ],
  },
  {
    company: "HelloFresh",
    title: "Forward Deployed Engineer",
    dates: "Nov 2024 – Oct 2025",
    points: [
      "Partnered with operations, supply chain and customer care teams to scope projects with agreed success metrics.",
      "Built and shipped AI-powered tools and automations, reducing time spent on targeted tasks by 30%.",
      "Led demos and onboarding, reaching 75% active adoption within 8 weeks of launch.",
      "Turned feedback from business stakeholders into product requirements.",
      "Owned production support for deployed solutions, cutting repeat incidents by 20%.",
    ],
  },
  {
    company: "eHealth4everyone",
    title: "AI Engineer",
    dates: "Jan 2019 – Aug 2023",
    points: [
      "Worked with public health programme teams to turn raw field data into AI and machine learning tools.",
      "Automated data collection, cleaning and labelling in Python, cutting training data preparation time by 40%.",
      "Trained and tested models against real field data, lifting accuracy by 15% before each release.",
      "Deployed models as Docker-based APIs on AWS, feeding programme apps relied on by 2,000 people.",
      "Monitored models for accuracy loss and drift, explained results to health teams and mentored junior engineers.",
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
      "Fixed-set eval harness (CI gate designed, not yet wired), deterministic guards and a human-review queue — Telecom Ticket Triage Agent case study. Claude and OpenAI APIs, tool use, structured outputs, RAG.",
    href: "/work/telecom-ticket-triage",
    link: "See the case study",
  },
  {
    name: "Customer discovery and delivery",
    evidence:
      "Discovery workshops, agreed success metrics, demos and onboarding driving 70% adoption in 6 weeks at Comcast and 75% in 8 weeks at HelloFresh.",
    href: "#experience",
    link: "See experience",
  },
  {
    name: "Python services and APIs",
    evidence:
      "FastAPI triage service with audit logging and PII redaction; Docker-based model APIs on AWS at eHealth4everyone feeding programme apps used by 2,000+ people.",
    href: "/work/telecom-ticket-triage",
    link: "See the case study",
  },
  {
    name: "Kubernetes and platform engineering",
    evidence:
      "Certified Kubernetes Administrator (CKA, Sep 2024); Platform Engineering IDP for AWS EKS with admission policy tests and rollback, proven in CI.",
    href: "https://github.com/Audu25/platform-engineering-idp",
    link: "View the code",
  },
  {
    name: "Cloud architecture",
    evidence:
      "AWS Certified Solutions Architect – Associate (Nov 2025); production AI and data solutions on AWS and Azure across telecoms, food delivery and digital health.",
    href: "#experience",
    link: "See experience",
  },
  {
    name: "Observability and production support",
    evidence:
      "Prometheus metrics and Grafana dashboards for handoff rate, false-urgent budget, cost and latency per ticket; 500 AI outputs reviewed a week at Comcast, repeat incidents cut 20% at HelloFresh.",
    href: "/work/telecom-ticket-triage",
    link: "See the case study",
  },
  {
    name: "Machine learning on messy data",
    evidence:
      "Python data pipelines at eHealth4everyone cutting training-data preparation time 40%; models lifted 15% in accuracy before release, monitored for drift.",
    href: "#experience",
    link: "See experience",
  },
];

export default function Home() {
  return (
    <>
      <section className="wrap grid items-center gap-12 py-12 sm:py-20 md:grid-cols-[1.7fr_1fr]">
        <div>
          <p className="text-muted">{site.name}, London</p>
          <h1 className="mt-3 font-display text-5xl font-medium uppercase leading-[1.05] sm:text-6xl lg:text-7xl">
            Forward Deployed <span className="block text-accent">AI Engineer</span>
          </h1>
          <p className="mt-5 max-w-xl text-lg">
            I turn messy customer problems into working AI, with 7 years of building and shipping AI
            and data solutions across telecoms, food delivery and digital health.
          </p>
          <p className="mt-4 font-medium">
            Open to Forward Deployed AI Engineer roles — London / remote.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-3">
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
            AWS Solutions Architect – Associate (Nov 2025) · CKA (Sep 2024) · MSc Information
            Technology, University of Derby
          </p>
        </div>
      </section>

      <section aria-label="Key results" className="border-y border-line bg-panel">
        <dl className="wrap grid gap-8 py-10 sm:grid-cols-3">
          {proof.map((item) => (
            <div key={item.figure} className="flex flex-col-reverse justify-end">
              <dt className="mt-1 text-sm text-muted">{item.text}</dt>
              <dd className="font-display text-5xl text-accent">{item.figure}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section id="work" className="wrap py-20">
        <h2 className="h2">Selected work</h2>
        <div className="mt-10 grid gap-8">
          <article className="grid gap-8 rounded-[17px] border border-line bg-panel p-6 sm:p-10 lg:grid-cols-[1.3fr_1fr]">
            <div>
              <h3 className="font-display text-3xl font-medium uppercase leading-tight sm:text-4xl">
                Telecom Ticket Triage Agent
              </h3>
              <p className="mt-4">
                So genuine outages stop waiting behind password resets: a triage system for a
                support team reading about 5,000 tickets a day by hand, with deterministic safety
                guards in code, a human-review queue for anything unsure, and every decision
                audited.
              </p>
              <dl className="mt-6 grid grid-cols-3 gap-4">
                <div>
                  <dd className="font-display text-3xl text-accent sm:text-4xl">
                    {baseline.outage_recall_pct}%
                  </dd>
                  <dt className="mt-1 text-sm text-muted">
                    outage recall ({baseline.outages_in_set}/{baseline.outages_in_set}) on the
                    fixed eval set
                  </dt>
                </div>
                <div>
                  <dd className="font-display text-3xl text-accent sm:text-4xl">
                    {baseline.accuracy_when_auto_routed_pct}%
                  </dd>
                  <dt className="mt-1 text-sm text-muted">accuracy when it auto-routes</dt>
                </div>
                <div>
                  <dd className="font-display text-3xl text-accent sm:text-4xl">
                    {baseline.auto_routed_pct}%
                  </dd>
                  <dt className="mt-1 text-sm text-muted">
                    of tickets auto-routed; the rest go to a person
                  </dt>
                </div>
              </dl>
              <p className="mt-4 text-muted">
                {llm
                  ? `On a fixed set of ${baseline.tickets} hard tickets the Claude agent scored ${llm.accuracy_pct}% against ${baseline.accuracy_pct}% for the original classifier.`
                  : `Measured on a fixed set of ${baseline.tickets} hard tickets: ${baseline.accuracy_pct}% category accuracy (82 of 99 clear tickets) for the classical baseline before the auto-route threshold; end to end, 39.4% of clear tickets are auto-routed correctly. The Claude agent is built but not yet scored. Includes a live demo (keyword fallback, not the measured model).`}
              </p>
              <p className="mt-4 text-sm text-muted">
                Limitations: simulated customer engagement on synthetic data; nothing here has run
                in a live support team. The full limits are stated in the case study.
              </p>
              <div className="mt-7 flex flex-wrap gap-3">
                <Link href={site.caseStudy} className="btn btn-primary">
                  Try it and read the case study
                </Link>
                <a href={site.repo} className="btn" target="_blank" rel="noopener noreferrer">
                  View the code
                </a>
              </div>
            </div>
            <figure className="self-center">
              <Image
                src="/images/triage/console-preview.svg"
                alt="Dark operations console showing triage KPIs, decisions by category, evaluation results and an audit trail. Labelled local demo, synthetic load."
                width={1600}
                height={1000}
                sizes="(max-width: 1024px) 90vw, 560px"
                className="h-auto w-full rounded-xl border border-line"
              />
              <figcaption className="mt-3 text-sm text-muted">
                Operations console running locally against synthetic demo load (120 seeded
                tickets, simulated ISP). Not production traffic.{" "}
                <span className="font-semibold uppercase tracking-wide">
                  Local demo · synthetic load
                </span>
              </figcaption>
              <div className="mt-5 rounded-xl border border-line bg-bg p-4">
                <p className="text-xs font-semibold uppercase tracking-wide text-muted">
                  Observability — Prometheus → Grafana
                </p>
                <p className="mt-2 text-sm">
                  <code>triage_requests_total</code>, <code>triage_human_handoffs_total</code>,{" "}
                  <code>triage_review_queue_depth</code>, <code>triage_latency_seconds</code>,{" "}
                  <code>triage_cost_usd_total</code>, <code>triage_guard_triggers_total</code>
                </p>
                <p className="mt-2 text-sm text-muted">
                  Handoff rate is the early-warning signal; false urgents are tracked as a budget
                  (15 in eval) so Network Operations keeps trusting the urgent flag; cost and
                  latency are attached per ticket. OpenTelemetry tracing and SLOs are design
                  targets in the case study, not yet implemented.
                </p>
              </div>
            </figure>
          </article>

          <article className="rounded-[17px] border border-line bg-panel p-6 sm:p-10">
            <h3 className="font-display text-3xl font-medium uppercase leading-tight sm:text-4xl">
              Platform Engineering IDP
            </h3>
            <p className="mt-4 max-w-3xl">
              A personal portfolio project: an internal developer platform designed for AWS EKS,
              where a developer fills in a form in Backstage and gets a repository, a pipeline, a
              catalog entry and a deployment — with Argo CD delivery and OpenTelemetry feeding
              Prometheus, Loki, Tempo and Grafana.
            </p>
            <p className="mt-4 max-w-3xl text-muted">
              What is proven: the service runs on a real Kubernetes API server in CI under
              restricted Pod Security, a secret rotates into the pod without a restart, a failed
              release keeps serving and rolls back, and admission policy refuses all 19 violation
              fixtures, backed by 188 admission policy tests. What is not: nothing has been
              applied to AWS, and Backstage, Argo CD and the observability stack have been rendered
              and validated, never started. The repository records every claim and how it was
              checked.
            </p>
            <div className="mt-7">
              <a href={site.platformRepo} className="btn" target="_blank" rel="noopener noreferrer">
                View the code on GitHub
              </a>
            </div>
          </article>

          <article className="rounded-[17px] border border-line bg-panel p-6 sm:p-10">
            <h3 className="font-display text-3xl font-medium uppercase leading-tight sm:text-4xl">
              Ask about Ufedo
            </h3>
            <p className="mt-3 text-sm font-semibold uppercase tracking-wide text-muted">
              Built, switched off pending facts approval
            </p>
            <p className="mt-4 max-w-3xl">
              An assistant that answers recruiter questions only from a facts file I approve, says
              &ldquo;I don&apos;t know&rdquo; instead of guessing, streams its replies and is held
              in check by rate limits, a daily cap and prompt caching.
            </p>
            <div className="mt-7">
              <Link href={site.askStudy} className="btn">
                Read the case study
              </Link>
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
          <p className="border-t border-line pt-8 text-sm text-muted">
            MSc Information Technology, University of Derby · BTech Mathematics &amp; Statistics,
            FUT Minna · AWS Solutions Architect – Associate (issued Nov 2025) · Certified
            Kubernetes Administrator (CKA, issued Sep 2024)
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
