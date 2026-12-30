import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import FlowDiagram, { FlowLegend } from "@/components/FlowDiagram";
import RepoProof from "@/components/RepoProof";
import TriageDemo from "@/components/TriageDemo";
import { triageFlow } from "@/lib/flows";
import { triageProof } from "@/lib/proof";
import { baseline, headlineStats, llm, pct, secs, usd, type EvalRun } from "@/lib/triage-eval";
import { site } from "@/lib/site";

const title = "Telecom Ticket Triage Agent";
const description =
  "Case study: a support-ticket triage system with safety guards in code, a human-review queue and a fixed 113-ticket evaluation. Simulated customer, synthetic data.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: site.caseStudy },
  openGraph: { type: "article", title, description, url: site.caseStudy, images: ["/opengraph-image"] },
};

// Set once the CI workflow is on the triage repository's main branch.
const hasCi = Boolean(triageProof.workflow);

const metrics = [
  ["Route outage tickets", "Under 5 minutes"],
  ["Route other tickets", "Under 15 minutes, down from about 4 hours"],
  ["Tag tickets correctly", "At least 90%"],
  ["Cut duplicate tickets", "By a third"],
];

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

function Section({ heading, id, children }: { heading: string; id?: string; children: React.ReactNode }) {
  return (
    <section id={id} className="mt-14">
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

export default function CaseStudy() {
  return (
    <article className="wrap max-w-3xl! py-12 sm:py-16">
      <Link href="/#work" className="link text-sm">
        Back to work
      </Link>
      <h1 className="h1 mt-6">{title}</h1>
      <p className="mt-5 text-lg">
        A simulated internet provider had outages stuck in the queue behind password resets. I
        built a system that sorts and routes support tickets and drafts replies, with safety rules
        in code and a person behind every uncertain decision.
      </p>
      <p className="mt-3 text-sm font-semibold uppercase tracking-wide text-muted">
        Simulated engagement · synthetic data
      </p>

      <dl className="mt-8 grid grid-cols-2 gap-6 rounded-[17px] border border-line bg-panel p-6 sm:grid-cols-4 sm:p-8">
        {headlineStats.map((item) => (
          <div key={item.label} className="flex flex-col-reverse justify-end">
            <dt className="mt-1 text-sm text-muted">{item.label}</dt>
            <dd className="font-display text-4xl text-accent sm:text-5xl">{item.figure}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-4 text-sm text-muted">
        {llm
          ? `Claude agent, measured ${llm.run_at} on a fixed set of ${llm.tickets} hard synthetic tickets. The first model scored ${baseline.accuracy_pct}% on the same set.`
          : `First model (logistic regression), measured ${baseline.run_at} on a fixed set of ${baseline.tickets} hard synthetic tickets. The Claude agent has not been scored on it yet.`}{" "}
        <a href="#limitations" className="link">
          Limitations
        </a>
      </p>

      <div className="mt-8">
        <RepoProof proof={triageProof} />
      </div>

      <div className="mt-10">
        <Shot
          wide
          src="/images/triage/console-preview.svg"
          alt="Dark operations console showing triage KPIs, decisions by category, evaluation results and an audit trail. Labelled local demo, synthetic load."
          width={1600}
          height={1000}
          caption="The operations console, running locally on 120 synthetic tickets. Not production traffic."
        />
      </div>

      <div className="mt-10">
        <TriageDemo />
        <p className="mt-3 text-sm text-muted">
          The result says whether the Claude agent or the offline keyword rules answered. The
          keyword rules keep this demo working without an API key. They are not the model measured
          above and do not match its scores.
        </p>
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
        <figure className="rounded-[17px] border border-line bg-panel p-4 sm:p-8">
          <FlowDiagram flow={triageFlow} id="triage" />
          <FlowLegend />
          <figcaption className="mt-4 text-sm text-muted">
            The model proposes and code decides. In the local demo, the review queue is held in
            memory and the audit log is a file on disk; a production version would use Postgres
            for both.
          </figcaption>
        </figure>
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
          The service around the agent can swap its decision-maker. Offline keyword rules run with
          no external dependency, so the service can be tested and demoed anywhere, and Claude is
          used only when an API key is set. Both go through the same guards. The v1 model runs
          separately, as the benchmark.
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
            <strong>It is the cheap option.</strong> It runs offline at $0 per ticket, so it could
            take the easy tickets and leave the hard ones to the agent.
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
          comparable across versions.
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
                {llm && <th scope="col" className="py-2 pr-4">Claude agent</th>}
                <th scope="col" className="py-2">First model (baseline)</th>
              </tr>
            </thead>
            <tbody>
              {rows.map(([label, value]) => (
                <tr key={label} className="border-b border-line">
                  <th scope="row" className="py-3 pr-4 font-medium">{label}</th>
                  {llm && <td className="py-3 pr-4">{value(llm)}</td>}
                  <td className="py-3">{value(baseline)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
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
          context, not keywords, is the judgement call where the Claude agent should earn its
          cost.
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
            <strong>Eval harness</strong> — one command scores the fixed set.{" "}
            {hasCi
              ? "CI runs the tests on every change, and fails if the first model's results on the 113 tickets move or the keyword rules drop below their floor on a 24-ticket sample."
              : "It is run by hand today; no build fails on a regression yet."}{" "}
            Kubernetes manifests (non-root deployment,
            probes, resource limits, HPA) describe the deployment shape; they have not been
            applied to a live cluster.
          </li>
        </ul>

        <Shot
          wide
          src="/images/triage/grafana-dashboard-preview.svg"
          alt="Grafana-style dashboard preview with triage volume, routing, queue depth and latency panels. Labelled local demo, synthetic load."
          width={1600}
          height={1000}
          caption="Grafana dashboard from the repository, showing the same local run on synthetic tickets."
        />
        <h3 className="h3 mt-10">What I watch, and why</h3>
        <dl className="mt-4 border-t border-line">
          {[
            ["triage_human_handoffs_total / triage_requests_total", "Handoff rate — the early-warning signal. A sudden rise means the model, the data or the world changed before accuracy reports catch up."],
            ["False-urgent rate (15 in the 113-ticket eval)", "A budget, not a footnote: if Network Operations stops trusting the urgent flag, 100% outage recall on paper means nothing in practice."],
            ["triage_latency_seconds (p50 / p95)", "Routing targets are under 5 minutes for outages and under 15 for everything else; latency is measured per ticket, per provider."],
            ["triage_cost_usd_total", "Per-ticket unit economics, so the Claude-versus-baseline decision is made with numbers: the baseline is $0 and about 1 ms."],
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

      <Section heading="Limitations" id="limitations">
        <ul className="list-disc space-y-3 pl-5 marker:text-accent">
          {!llm && (
            <li>
              <strong>The Claude agent is not scored yet.</strong> It is built, but whether it tells
              one home from an area better than the first model is still a hypothesis.
            </li>
          )}
          <li>
            Simulated customer engagement, synthetic data. The customer, every ticket and the
            knowledge base are fictional, and the system has never run in a live support team.
            Accuracy on real tickets would likely be lower.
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
            the input distribution. An eval gate catches regressions on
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
          {!llm && <li>Score the Claude agent on the fixed set and publish its failures next to the baseline&apos;s.</li>}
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

    </article>
  );
}
