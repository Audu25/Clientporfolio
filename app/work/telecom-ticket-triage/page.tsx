import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import ContactButtons from "@/components/ContactButtons";
import TriageDemo from "@/components/TriageDemo";
import CaseStudyChrome from "@/components/CaseStudyChrome";
import { ViewTransition } from "react";
import { baseline, llm, type EvalRun } from "@/lib/triage-eval";
import { site } from "@/lib/site";

const title = "Telecom Ticket Triage Agent";
const description =
  "Case study: a ticket-triage system with deterministic safety guards, a human-review queue and a fixed 113-ticket evaluation. 100% outage recall for the measured baseline; the Claude agent is built but not yet scored. Synthetic data, simulated customer.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: site.caseStudy },
  openGraph: { type: "article", title, description, url: site.caseStudy, images: ["/opengraph-image"] },
};

const headline = [
  {
    figure: `${baseline.outage_recall_pct}%`,
    label: `outage recall (${baseline.outages_in_set}/${baseline.outages_in_set}) on the fixed eval set`,
  },
  {
    figure: `${baseline.accuracy_when_auto_routed_pct}%`,
    label: "accuracy when it auto-routes",
  },
  {
    figure: `${baseline.auto_routed_pct}%`,
    label: "of tickets auto-routed; the rest go to a person",
  },
  {
    figure: `${baseline.accuracy_pct}%`,
    label: "category accuracy on clear tickets (82 of 99), before the auto-route threshold — below the 90% target",
  },
];

const metrics = [
  ["Route outage tickets", "Under 5 minutes"],
  ["Route other tickets", "Under 15 minutes, down from about 4 hours"],
  ["Tag tickets correctly", "At least 90%"],
  ["Cut duplicate tickets", "By a third"],
];

const pct = (n: number) => `${n.toFixed(1)}%`;
const usd = (n: number) => (n === 0 ? "$0" : `$${n.toFixed(4)}`);
const secs = (n: number) => (n < 0.01 ? "about 1 ms" : `${n.toFixed(1)} s`);

const rows: [string, (run: EvalRun) => string][] = [
  ["Accuracy, 99 clear tickets", (r) => pct(r.accuracy_pct)],
  ["Accuracy when it auto-routes", (r) => pct(r.accuracy_when_auto_routed_pct)],
  ["Tickets auto-routed", (r) => pct(r.auto_routed_pct)],
  ["Outage recall (30 outages)", (r) => pct(r.outage_recall_pct)],
  ["Wrongly flagged urgent", (r) => String(r.false_urgent_count)],
  ["Vague tickets sent to a person", (r) => pct(r.unclear_sent_to_human_pct)],
  ["Cost per ticket", (r) => usd(r.cost_per_ticket_usd)],
  ["Response time, median / 95th percentile", (r) => `${secs(r.latency_median_s)} / ${secs(r.latency_p95_s)}`],
];

function Section({ heading, children }: { heading: string; children: React.ReactNode }) {
  const id = heading.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  return (
    <section id={id} className="mt-14 scroll-mt-28">
      <h2 className="h2">{heading}</h2>
      <div className="mt-5 space-y-4">{children}</div>
    </section>
  );
}

function Shot({ src, alt, width, height, caption, wide = false }: { src: string; alt: string; width: number; height: number; caption: string; wide?: boolean }) {
  return (
    <figure>
      <Image
        src={src}
        alt={alt}
        width={width}
        height={height}
        unoptimized={src.endsWith(".svg")}
        sizes={wide ? "(max-width: 768px) 90vw, 768px" : "(max-width: 768px) 90vw, 600px"}
        className={`mx-auto h-auto w-full rounded-xl border border-line bg-white ${wide ? "" : "max-w-[600px]"}`}
      />
      <figcaption className="mt-2 text-center text-sm text-muted">{caption}</figcaption>
    </figure>
  );
}

function DiagramBox({
  x,
  y,
  width,
  heading,
  detail,
}: {
  x: number;
  y: number;
  width: number;
  heading: string;
  detail: string;
}) {
  return (
    <g>
      <rect x={x} y={y} width={width} height={64} rx={12} fill="none" stroke="currentColor" strokeOpacity={0.45} />
      <text x={x + width / 2} y={y + 27} textAnchor="middle" fontSize={16} fontWeight={600} fill="currentColor">
        {heading}
      </text>
      <text x={x + width / 2} y={y + 48} textAnchor="middle" fontSize={12.5} fill="currentColor" opacity={0.72}>
        {detail}
      </text>
    </g>
  );
}

function DiagramArrow({ x1, y1, x2, y2 }: { x1: number; y1: number; x2: number; y2: number }) {
  return (
    <line
      x1={x1}
      y1={y1}
      x2={x2}
      y2={y2}
      stroke="currentColor"
      strokeOpacity={0.6}
      strokeWidth={1.5}
      markerEnd="url(#triage-arrow)"
    />
  );
}

function ArchitectureDiagram() {
  return (
    <figure>
      <svg
        viewBox="0 0 720 560"
        role="img"
        aria-label="Architecture diagram: a ticket arrives through a mock Zendesk webhook, personal data is redacted, a triage provider (TF-IDF baseline or Claude agent with tool use) returns a structured decision, deterministic guards in code apply the outage and confidence rules, confident tickets are routed with a drafted reply and unsure ones enter a human-review queue, and every step is written to an audit log with cost and latency tracing."
        className="h-auto w-full rounded-xl border border-line bg-panel p-2"
      >
        <defs>
          <marker id="triage-arrow" viewBox="0 0 10 10" refX={8} refY={5} markerWidth={6} markerHeight={6} orient="auto-start-reverse">
            <path d="M 0 0 L 10 5 L 0 10 z" fill="currentColor" opacity={0.6} />
          </marker>
        </defs>
        <DiagramBox x={150} y={16} width={420} heading="Ticket arrives" detail="mock Zendesk webhook — no live integration" />
        <DiagramArrow x1={360} y1={80} x2={360} y2={104} />
        <DiagramBox x={150} y={108} width={420} heading="PII redaction" detail="before the model and before logging" />
        <DiagramArrow x1={360} y1={172} x2={360} y2={196} />
        <DiagramBox
          x={60}
          y={200}
          width={600}
          heading="Triage provider"
          detail="v1 TF-IDF baseline · v2 Claude agent (search_knowledge_base, submit_triage) · offline deterministic"
        />
        <DiagramArrow x1={360} y1={264} x2={360} y2={288} />
        <DiagramBox
          x={60}
          y={292}
          width={600}
          heading="Deterministic guards in code"
          detail="outages always urgent · under 60% confidence, unclear, refusal or error → human review"
        />
        <DiagramArrow x1={220} y1={356} x2={180} y2={396} />
        <DiagramArrow x1={500} y1={356} x2={540} y2={396} />
        <DiagramBox x={20} y={400} width={320} heading="Route + drafted reply" detail="confident decisions, grounded in approved policies" />
        <DiagramBox x={380} y={400} width={320} heading="Human-review queue" detail="approve / reject, with a general holding reply" />
        <DiagramArrow x1={180} y1={464} x2={300} y2={492} />
        <DiagramArrow x1={540} y1={464} x2={420} y2={492} />
        <DiagramBox x={150} y={496} width={420} heading="Audit log + tracing" detail="every decision, guard and review, with cost and latency" />
      </svg>
      <figcaption className="mt-2 text-sm text-muted">
        Two triage engines behind one service, so they can be compared on identical inputs. The
        model does judgement; code does policy. A model can be wrong about a category — it cannot
        be wrong about whether a low-confidence ticket reaches a human, because that decision is
        not the model&apos;s to make.
      </figcaption>
    </figure>
  );
}

export default function CaseStudy() {
  return (
    <div className="wrap grid gap-12 py-12 sm:py-16 lg:grid-cols-[220px_minmax(0,48rem)] lg:justify-center">
      <CaseStudyChrome items={[
        { id: "try-it", label: "Try it" },
        { id: "customer-problem", label: "Customer problem" },
        { id: "discovery-and-success-metrics", label: "Discovery and metrics" },
        { id: "architecture", label: "Architecture" },
        { id: "key-decisions-and-tradeoffs", label: "Key decisions" },
        { id: "evaluation-and-failure-analysis", label: "Evaluation" },
        { id: "production-layer", label: "Production layer" },
        { id: "rollout-shadow-assisted-auto-route", label: "Rollout" },
        { id: "limitations", label: "Limitations" },
        { id: "next-steps", label: "Next steps" },
      ]} />
    <article className="min-w-0">
      <Link href="/#work" className="link text-sm">
        Back to work
      </Link>
      <h1 className="mt-6 font-display text-[clamp(2.2rem,1.7rem+2.6vw,3.75rem)] font-semibold leading-[1.05] tracking-[-0.035em]">{title}</h1>
      <p className="mt-5 text-lg">
        A ticket-triage system designed so genuine outages stop waiting behind password resets: a
        measured classical baseline, a Claude agent with deterministic safety guards around it, and
        a production service layer — FastAPI, a human-review queue, audit logging, PII redaction,
        per-ticket cost and latency records, and a fixed-set eval harness.
      </p>

      <dl className="mt-8 grid grid-cols-2 gap-6 rounded-[17px] border border-line bg-panel p-6 sm:grid-cols-4 sm:p-8">
        {headline.map((item) => (
          <div key={item.label} className="flex flex-col-reverse justify-end">
            <dt className="mt-1 text-sm text-muted">{item.label}</dt>
            <dd className="metric text-4xl font-semibold text-accent sm:text-5xl">{item.figure}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-4 text-sm text-muted">
        Baseline measured {baseline.run_at} on a fixed set of {baseline.tickets} hard
        tickets.{" "}
        {llm
          ? `The Claude agent scored ${llm.accuracy_pct}% on the same set.`
          : "The Claude agent is built but not yet scored, so no figures are claimed for it."}{" "}
        Full limitations are stated below.
      </p>

      <div id="try-it" className="mt-10 scroll-mt-28">
        <TriageDemo />
        <p className="mt-3 text-sm text-muted">
          About this demo: with no Anthropic API key configured it runs a small keyword-based
          offline provider so the page always works. That provider is <strong>not</strong> the
          measured TF-IDF/logistic-regression baseline and does not reproduce its scores — on the
          eval set it flags fewer outages as urgent than the measured model&apos;s 30 of 30. The
          figures on this page come from the offline evaluation of the baseline, not from this
          demo.
        </p>
      </div>

      <div className="mt-10">
        <ViewTransition name="triage-console"><Shot
          wide
          src="/images/triage/console-preview.svg"
          alt="Dark operations console showing triage KPIs, decisions by category, evaluation results and an audit trail."
          width={1600}
          height={1000}
          caption="Operations console running locally (120 seeded tickets). Not production traffic."
        /></ViewTransition>
      </div>

      <Section heading="Customer problem">
        <p>
          The simulated internet provider receives roughly 5,000 support tickets a day. Eight
          agents read and route them by hand: routing alone takes around four hours on a normal
          day and over a day when busy. Because the queue is effectively first-come-first-served
          at the routing step, a street-level outage can sit behind password resets and billing
          questions. Duplicates compound it — the same incident generates multiple tickets, each
          consuming agent reading time, with no early signal that they are the same event.
        </p>
        <p>
          The cost is not just agent time. It is time-to-first-action on the tickets that matter
          most: an outage identified in four hours has already generated repeat contacts, churn
          risk and a backlog that makes the next day worse.
        </p>
      </Section>

      <Section heading="Discovery and success metrics">
        <p>
          I treated this as a forward-deployed engagement, not a modelling exercise: agree what
          &ldquo;good&rdquo; means before building anything. The targets were operational, not
          model-shaped:
        </p>
        <dl className="border-t border-line">
          {metrics.map(([goal, target]) => (
            <div key={goal} className="grid gap-1 border-b border-line py-3 sm:grid-cols-2">
              <dt className="font-semibold">{goal}</dt>
              <dd>{target}</dd>
            </div>
          ))}
        </dl>
        <p>
          Those targets shaped every later decision. The 5-minute outage target is why outage
          detection is a recall problem first (never miss one) and a precision problem second, and
          why the system is encouraged to hand uncertain tickets to a human rather than guess. A
          fast wrong route is worse than a slightly slower human one for everything except
          outages, where a fast escalation is the safe failure mode.
        </p>
        <p>
          <strong>In scope:</strong> classify each ticket as outage, technical, billing, account or
          unclear; flag outages as urgent; route to the responsible team; draft a first reply
          grounded in approved policies; hand anything unsure to a human reviewer.{" "}
          <strong>Out of scope:</strong> live Zendesk integration (a mock webhook stands in for
          it) and non-English tickets. The risk in this system is triage quality and failure
          behaviour, not API plumbing, so proving those first keeps the eventual integration a
          small, well-understood step.
        </p>
      </Section>

      <Section heading="Architecture">
        <ArchitectureDiagram />
        <p>
          <strong>v1 — TF-IDF + logistic regression.</strong> A classical text classifier: cheap,
          fast (about 1 ms per ticket, $0 marginal cost), deterministic, and a credible baseline
          any fancier approach has to beat to justify itself.
        </p>
        <p>
          <strong>v2 — Claude agent with tool use.</strong> The agent calls{" "}
          <code>search_knowledge_base</code> over 11 approved policies to ground its first-reply
          draft, and must return its decision through <code>submit_triage</code> as structured
          JSON — category, urgency, routing, confidence and draft reply in a schema the rest of
          the system can validate, log and act on. No free-text parsing of model output anywhere
          downstream.{llm?.model ? ` The agent model is ${llm.model}.` : ""}
        </p>
        <p>
          Around both sits a provider abstraction: an offline deterministic provider runs with no
          external dependency, which is what makes the service testable and demoable anywhere, and
          the Claude provider activates only when an API key is set. The service never silently
          depends on a key being present, and never fails open into an unguarded model call.
        </p>
      </Section>

      <Section heading="Key decisions and tradeoffs">
        <h3 className="h3 pt-2">Deterministic guards in code, not model confidence</h3>
        <p>
          The safety-critical rules do not live in a prompt. They live in code, where they can be
          unit-tested and cannot be talked out of existence by a strange ticket: outages are
          always urgent, whatever the model proposed; and confidence below 60%, an
          &ldquo;unclear&rdquo; classification, a model refusal or an API error all route to human
          review, with a general holding reply drafted for the customer.
        </p>
        <h3 className="h3 pt-2">The 60% threshold: precision bought with coverage</h3>
        <p>
          The threshold is a dial between two failure costs. Lower it and more tickets auto-route
          but more of those routes are wrong; raise it and auto-routing gets safer while humans
          absorb more of the queue, recreating the original bottleneck. The baseline shows the
          trade concretely: its category predictions are right on {pct(baseline.accuracy_pct)}{" "}
          of clear tickets (82 of 99) before any threshold is applied, but it only auto-routes{" "}
          {pct(baseline.auto_routed_pct)} of them (42 of 99), at{" "}
          {pct(baseline.accuracy_when_auto_routed_pct)} accuracy on those (39 of 42). Counted
          end to end — a ticket only succeeds if it is auto-routed correctly, with every handoff
          a miss — that is 39 of 99, or 39.4%. That gap is the price of caution, paid
          deliberately, and the threshold should be re-tuned per category
          with real traffic: the right setting for billing is not the right setting anywhere near
          outages.
        </p>
        <h3 className="h3 pt-2">Why keep both the baseline and the LLM</h3>
        <ul className="list-disc space-y-3 pl-5 marker:text-accent">
          <li>
            <strong>It is the bar.</strong> If an LLM agent cannot beat logistic regression on the
            same fixed eval set, the extra cost, latency and operational surface are not
            justified. Without a baseline, &ldquo;the agent works well&rdquo; is unfalsifiable.
          </li>
          <li>
            <strong>It is the fallback.</strong> It runs offline at $0 per ticket. If the model
            provider is down, triage degrades to the baseline plus human review instead of
            stopping.
          </li>
          <li>
            <strong>It is the diagnostic.</strong> Its failures are legible — specific phrasings
            pull it toward specific wrong categories — which made the failure analysis below
            possible.
          </li>
        </ul>
        <p>
          The likely end-state with a real customer is a cascade — baseline handles the clear
          majority, LLM handles ambiguity and drafting — but that is a decision to make with
          measured Claude numbers in hand, not before. And when a ticket does go to a human, the
          customer still gets a general acknowledgement: silence reads as being ignored and
          generates duplicates, while a specific reply for a ticket the system did not understand
          risks confidently wrong advice.
        </p>
      </Section>

      <Section heading="Evaluation and failure analysis">
        <p>
          Evaluation runs against a fixed set of {baseline.tickets} hard synthetic tickets: 30
          outage, 27 technical, 22 billing, 20 account and {baseline.unclear_tickets} vague. They
          are written the way customers actually write — slang, typos, mixed issues in one ticket,
          and single-home faults that look like area outages. The set is fixed so results are
          comparable across versions; when the Claude agent is scored, it will be scored on
          exactly these tickets.
        </p>
        <p>
          The definitions are reported together so none can be gamed alone. Category accuracy
          ({pct(baseline.accuracy_pct)}, 82 of {baseline.clear_tickets} clear tickets) measures
          the classifier&apos;s predictions whether or not a ticket was auto-routed. Coverage
          ({pct(baseline.auto_routed_pct)}, 42 of {baseline.clear_tickets}) and
          accuracy-when-auto-routing ({pct(baseline.accuracy_when_auto_routed_pct)}, 39 of 42)
          show what the threshold then does with those predictions — and end to end, counting
          every handoff as a miss, 39 of {baseline.clear_tickets} clear tickets (39.4%) were
          auto-routed correctly. Outage recall and false urgents are reported separately because
          they carry asymmetric operational cost.
        </p>
        <h3 className="h3 pt-2">The 100%-clean trap</h3>
        <p>
          The first model scored 100% on clean, well-written tickets — and 50% (2 of 4) on messy
          ones. That gap is the whole lesson: a tidy eval set measures how well the model handles
          tickets nobody sends. Retraining with slang and typos reached 12 of 12 on the messy
          sample; the harder {baseline.tickets}-ticket set then exposed the real level,{" "}
          {pct(baseline.accuracy_pct)}. Each round of evaluation made the number worse and the
          knowledge better. I would rather present an honest {pct(baseline.accuracy_pct)} with a
          named failure mode than a flattering 100% that collapses on first contact with real
          customers.
        </p>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm sm:text-base">
            <caption className="sr-only">
              Evaluation results on the fixed ticket set for each version
            </caption>
            <thead>
              <tr className="border-b border-line">
                <th scope="col" className="py-2 pr-4">Measure</th>
                <th scope="col" className="py-2 pr-4">v1 baseline</th>
                <th scope="col" className="py-2">v2 Claude agent</th>
              </tr>
            </thead>
            <tbody>
              {rows.map(([label, value]) => (
                <tr key={label} className="border-b border-line">
                  <th scope="row" className="py-3 pr-4 font-medium">{label}</th>
                  <td className="py-3 pr-4">{value(baseline)}</td>
                  <td className="py-3">{llm ? value(llm) : "Not yet scored"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {!llm && (
          <p className="rounded-xl border border-accent p-4 text-sm">
            <strong>The Claude agent has not been scored yet.</strong> It is built, with tool use
            and guards in place, but no accuracy, cost or latency figures exist for it, and none
            are claimed here. Its numbers will be added from one run of the same harness on the
            same fixed set, not estimated.
          </p>
        )}
        <h3 className="h3 pt-2">The key failure: one home vs. an area</h3>
        <p>
          The dominant failure is distinguishing a single-home fault from an area outage. Nine
          technical tickets — one household&apos;s problem — were classified as outages, and two
          of those were auto-routed to Network Operations as urgent. The language overlaps heavily
          (&ldquo;no internet since this morning&rdquo;, &ldquo;whole house is down&rdquo; vs.
          &ldquo;whole street is down&rdquo;), and a TF-IDF model sees word overlap, not scope.
          Secondary failures: IPv6, VPN and router-login issues mislabelled into neighbouring
          categories.
        </p>
        <p>
          Operationally, this failure direction is the tolerable one — a false urgent costs
          Network Operations a look; a missed outage costs hours — which is why the guards bias
          that way. But {baseline.false_urgent_count} false urgents in a small eval set would not
          scale as noise at 5,000 tickets a day; it would become its own queue. Reading scope and
          context, not keywords, is precisely the judgement call where the Claude agent is
          expected to earn its cost. Expected, not assumed: that claim stays unmade until the
          agent is scored on the same set.
        </p>
        <Shot
          src="/images/triage/messy-results.webp"
          alt="Terminal output of the v1 model showing 1.00 on 200 clean test tickets and all 12 hand-picked messy tickets marked OK"
          width={587}
          height={507}
          caption="v1 on its own small test sets: perfect, and a poor guide to the harder set above."
        />
      </Section>

      <Section heading="Production layer">
        <p>
          Triage quality is only half the product. The other half is being able to run it, observe
          it, audit it and change it safely — the difference between a demo and something an
          operations team can be handed:
        </p>
        <ul className="list-disc space-y-3 pl-5 marker:text-accent">
          <li>
            <strong>FastAPI service</strong> exposing the triage workflow as a deployable API,
            with a mock Zendesk webhook exercising the integration boundary end to end.
          </li>
          <li>
            <strong>Human-review queue</strong> with list, approve and reject, so handoffs are a
            workflow, not a dead letter box. Reviewer decisions are also the raw material for
            future labelled training and eval data.
          </li>
          <li>
            <strong>Audit log and tracing</strong> — every decision, guard intervention and
            reviewer action recorded, with per-ticket cost and latency attached, so any routing
            outcome can be reconstructed and the unit economics are observable per ticket.
          </li>
          <li>
            <strong>PII redaction</strong> before the model and before logging: customer data is
            minimised at the boundary, not scrubbed as an afterthought.
          </li>
          <li>
            <strong>Operations console and monitoring</strong> — KPI cards, live triage with the
            guard explanation for every decision, the review queue and audit trail; Prometheus{" "}
            <code>triage_*</code> metrics with bounded label cardinality, and a provisioned
            Grafana dashboard in a Docker Compose stack (app, Prometheus, Grafana). Any numbers
            shown from that stack come from a local run seeded with synthetic demo load — not
            production traffic.
          </li>
          <li>
            <strong>Eval harness</strong> — the fixed eval set runs locally against the baseline
            (and the Claude agent, once scored). A CI regression gate is designed but{" "}
            <strong>not yet wired up</strong>: there is no workflow file in the repo yet, and the
            harness defaults to a small sample, so no build currently fails on a regression.
            Kubernetes manifests (non-root deployment,
            probes, resource limits, HPA) describe the deployment shape; they have not been
            applied to a live cluster.
          </li>
        </ul>

        <Shot
          wide
          src="/images/triage/grafana-dashboard-preview.svg"
          alt="Grafana-style dashboard preview with triage volume, routing, queue depth and latency panels."
          width={1600}
          height={1000}
          caption="Grafana dashboard (provisioned in the repo) over Prometheus triage_* metrics, previewed from a local run. Not production traffic."
        />
        <h3 className="h3 mt-10">What I watch, and why</h3>
        <dl className="mt-4 border-t border-line">
          {[
            ["triage_human_handoffs_total / triage_requests_total", "Handoff rate — the early-warning signal. A sudden rise means the model, the data or the world changed before accuracy reports catch up."],
            ["False-urgent rate (15 in the 113-ticket eval)", "A budget, not a footnote: if Network Operations stops trusting the urgent flag, 100% outage recall on paper means nothing in practice."],
            ["triage_latency_seconds (p50 / p95)", "Routing targets are under 5 minutes for outages and under 15 for everything else; latency is measured per ticket, per provider."],
            ["triage_cost_usd_total", "Per-ticket unit economics, so the Claude-versus-baseline decision is made with numbers: the baseline is $0 and about 1 ms; Claude is not yet scored."],
            ["triage_guard_triggers_total, triage_provider_errors_total, triage_pii_redacted_total", "Guard interventions, provider failures and redactions are first-class metrics — every failure path ends at a human, and that should be visible, not silent."],
            ["triage_review_queue_depth", "Queue depth against the 8-agent team: coverage is only useful if the human queue it creates is staffable."],
          ].map(([metric, why]) => (
            <div key={metric} className="grid gap-1 border-b border-line py-3 sm:grid-cols-2">
              <dt><code className="text-sm">{metric}</code></dt>
              <dd className="text-sm text-muted">{why}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-4 text-sm text-muted">
          Design targets, not yet implemented: OpenTelemetry traces tying a single ticket
          across webhook, redaction, provider, guards and routing (today that path is recorded
          in the audit log with per-ticket cost and latency), and SLOs on outage time-to-route
          and handoff rate with rollback to assisted mode on breach. Dashboard numbers above are
          from the local seeded
          run — synthetic load, not production traffic.
        </p>
      </Section>

      <Section heading="Rollout: shadow, assisted, auto-route">
        <p>No stage is entered on enthusiasm; each has a gate tied to the discovery targets.</p>
        <ol className="list-decimal space-y-3 pl-5 marker:text-accent">
          <li>
            <strong>Shadow mode.</strong> The system triages real tickets but takes no action;
            its decisions are compared against the human agents&apos; actual routing. Gate:
            outage recall at or near 100% on live traffic, tagging accuracy trending to the 90%
            target, every disagreement reviewed and categorised. This also produces the first
            honestly labelled, real-distribution dataset.
          </li>
          <li>
            <strong>Assisted mode.</strong> The system routes and drafts, but a human approves
            before anything reaches the customer or the destination team. Gate: approval rate and
            edit distance on drafts show review is verification, not rework, and the false-urgent
            rate is low enough that Network Operations trusts the urgent flag.
          </li>
          <li>
            <strong>Auto-route, per category.</strong> Categories graduate individually, starting
            where a wrong route is cheapest (billing, account) and only later approaching
            anything outage-adjacent. Outages keep their deterministic urgent guard at every
            stage, and any category can be demoted back to assisted mode if live metrics regress.
          </li>
        </ol>
      </Section>

      <Section heading="Limitations">
        <ul className="list-disc space-y-3 pl-5 marker:text-accent">
          <li>
            Built and evaluated on a simulated ISP dataset; not yet run on live traffic. Accuracy on real tickets would likely be lower.
          </li>
          <li>
            <strong>The Claude agent is unscored</strong> — it has not been run with an Anthropic
            API key yet. The central v2 claim, that an LLM resolves the one-home-vs-area failure
            better than the baseline, is currently a hypothesis with an architecture, not a
            result.
          </li>
          <li>
            Category accuracy is below target: {pct(baseline.accuracy_pct)} (82 of 99 clear
            tickets) against a 90% target, and only 39.4% of clear tickets are auto-routed
            correctly end to end.
            The gap is concentrated in known failure modes, but it is a gap. Routing time and
            duplicate reduction were targets and have not been measured; the duplicate target has
            no mechanism behind it yet.
          </li>
          <li>
            The {baseline.tickets} evaluation tickets and their labels were written by me with AI
            help and have not been independently reviewed, so results measure performance against
            my own labelling judgement, not ground truth.
          </li>
          <li>
            Confidence calibration is unknown: the 60% threshold assumes confidence scores mean
            something comparable across categories and providers, which needs calibration against
            real outcomes.
          </li>
          <li>
            English only, and no live Zendesk integration. Both are scoped exclusions a real
            deployment would need to close, and non-English traffic would need its own eval set,
            not an assumption of transfer.
          </li>
          <li>
            Distribution shift: real ticket mix, seasonal incidents and product changes will move
            the input distribution. Even once wired up, an eval gate catches regressions on
            yesterday&apos;s tickets, not tomorrow&apos;s. Console and dashboard numbers are
            local demo synthetic load, not
            customer or production results.
          </li>
        </ul>
      </Section>

      <Section heading="The v1 baseline demo">
        <p>These are screenshots of the original Streamlit demo, which runs the baseline model only.</p>
        <Shot
          src="/images/triage/outage-demo.webp"
          alt="v1 demo result: outage, urgent, 89% confidence, routed to Network Operations with a template draft reply"
          width={747}
          height={802}
          caption="v1: an outage is flagged urgent and routed to Network Operations."
        />
        <Shot
          src="/images/triage/hello-demo.webp"
          alt="v1 demo result for the word hello: 34% confidence, sent to human review with a general reply"
          width={842}
          height={875}
          caption="v1: a vague ticket goes to a person instead of being guessed."
        />
      </Section>

      <Section heading="Next steps">
        <ul className="list-disc space-y-2 pl-5 marker:text-accent">
          <li>Score the Claude agent on the fixed set and publish its failures next to the baseline&apos;s.</li>
          <li>With a real customer: re-run discovery, get real labelled tickets with independently reviewed labels, and decide baseline vs. LLM vs. cascade on measured accuracy, cost and latency.</li>
          <li>Shadow-mode deployment behind their real helpdesk, then calibrate thresholds per category from shadow data.</li>
          <li>Build the duplicate-detection mechanism against real incident patterns to chase the one-third reduction target.</li>
        </ul>
        <p className="pt-4">
          The through-line is the forward-deployed one: start from the customer&apos;s operational
          pain, agree measurable targets, build the simplest thing that can be measured honestly,
          let evaluation — not optimism — decide what gets automated, and wrap it in the
          production controls that make automation safe to trust.
        </p>
        <div className="flex flex-wrap gap-3 pt-4">
          <a href={site.repo} className="btn" target="_blank" rel="noopener noreferrer">
            View the code on GitHub
          </a>
        </div>
      </Section>

      <section className="mt-16 rounded-[17px] border border-line bg-panel p-6 sm:p-10">
        <h2 className="h2">Want this kind of work?</h2>
        <p className="mt-4 max-w-2xl">
          I&apos;m open to forward deployed and applied AI engineering roles, based in London.
          Email is the quickest way to reach me: {site.email}
        </p>
        <div className="mt-7 flex flex-wrap gap-3">
          <ContactButtons />
          <a href={site.github} className="btn" target="_blank" rel="noopener noreferrer">
            GitHub
          </a>
        </div>
      </section>
    </article>
    </div>
  );
}
