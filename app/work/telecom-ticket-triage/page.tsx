import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import TriageDemo from "@/components/TriageDemo";
import { baseline, llm, type EvalRun } from "@/lib/triage-eval";
import { site } from "@/lib/site";

const title = "Telecom Ticket Triage Agent";
const description =
  "Case study: a Claude tool-use agent that classifies, prioritises and routes support tickets, with a live demo and a fixed 113-ticket evaluation against a baseline, on synthetic data.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: site.caseStudy },
  openGraph: { type: "article", title, description, url: site.caseStudy, images: ["/opengraph-image"] },
};

const metrics = [
  ["Route outage tickets", "Under 5 minutes"],
  ["Route other tickets", "Under 15 minutes, down from about 4 hours"],
  ["Tag tickets correctly", "At least 90%"],
  ["Cut duplicate tickets", "By a third"],
];

const flow = [
  ["Ticket", "Free text from a customer."],
  ["Claude agent", "Reads it and decides what to look up."],
  ["Knowledge base", "search_knowledge_base returns the matching policies."],
  ["Structured decision", "submit_triage: category, priority, confidence, reply."],
  ["Guards in code", "Outages are always urgent. Low confidence goes to a person."],
  ["Route and draft", "Team queue, or Human review with a general reply."],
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
  return (
    <section className="mt-14">
      <h2 className="h2">{heading}</h2>
      <div className="mt-5 space-y-4">{children}</div>
    </section>
  );
}

function Shot({ src, alt, width, height, caption }: { src: string; alt: string; width: number; height: number; caption: string }) {
  return (
    <figure>
      <Image
        src={src}
        alt={alt}
        width={width}
        height={height}
        sizes="(max-width: 768px) 90vw, 600px"
        className="mx-auto h-auto w-full max-w-[600px] rounded-xl border border-line bg-white"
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
      <h1 className="mt-6 font-display text-4xl font-medium uppercase leading-tight sm:text-6xl">{title}</h1>
      <p className="mt-5 text-lg">
        Support staff were reading every ticket by hand, and outages waited behind password
        resets. I built an agent to sort and route them, first with a classic model and then with
        Claude, and measured both on the same fixed set of hard tickets.
      </p>
      <p className="mt-6 rounded-xl border border-accent p-4 text-sm">
        <strong>This is a simulated engagement.</strong> The customer, including its head of
        support &ldquo;Dana&rdquo;, is fictional, and every ticket and knowledge base article is
        synthetic. No real customer or company data was used, and nothing here has run in a live
        support team.
      </p>

      <div className="mt-10">
        <TriageDemo />
      </div>

      <Section heading="Customer problem">
        <p>
          A mid-sized internet provider receives about 5,000 support tickets a day by email and
          web form into Zendesk. Eight agents read each one, tag it and forward it. Routing takes
          about 4 hours, and over a day when busy. Customers with no service get angry and send
          duplicates.
        </p>
      </Section>

      <Section heading="Discovery">
        <p>
          I ran discovery as a simulated customer interview and wrote a brief covering the
          problem, the current process and how success would be measured. These were the targets:
        </p>
        <dl className="border-t border-line">
          {metrics.map(([goal, target]) => (
            <div key={goal} className="grid gap-1 border-b border-line py-3 sm:grid-cols-2">
              <dt className="font-semibold">{goal}</dt>
              <dd>{target}</dd>
            </div>
          ))}
        </dl>
      </Section>

      <Section heading="Scope">
        <p>
          <strong>In:</strong> classify tickets, flag outages, draft a first reply from approved
          policies, hand unsure tickets to a person.
        </p>
        <p>
          <strong>Out:</strong> live Zendesk integration and non-English tickets.
        </p>
      </Section>

      <Section heading="Architecture">
        <p>
          Version 2 is a Claude agent using tool use. It searches a small knowledge base, then
          submits one structured decision. Ordinary code, not the model, applies the safety rules.
        </p>
        <figure>
          <ol className="grid gap-2 sm:grid-cols-2" aria-label="Agent flow, in order">
            {flow.map(([name, text], index) => (
              <li key={name} className="relative rounded-xl border border-line bg-panel p-4">
                <span className="font-display text-sm text-accent">Step {index + 1}</span>
                <p className="font-semibold">{name}</p>
                <p className="text-sm text-muted">{text}</p>
              </li>
            ))}
          </ol>
          <figcaption className="mt-2 text-sm text-muted">
            The model never decides alone whether an unsure ticket is sent: the 60% confidence
            floor and the outage rule are code.
          </figcaption>
        </figure>
        <p>
          Python with the Anthropic SDK for the agent and the eval; the same agent runs in this
          site&apos;s demo through a Next.js server route. The v1 classifier (character TF-IDF with
          logistic regression and fixed template replies) is kept as the baseline.
          {llm?.model ? ` The agent model is ${llm.model}.` : ""}
        </p>
      </Section>

      <Section heading="Data and evaluation set">
        <p>
          The public dataset I found was about online shopping, not telecom, so the training data
          is synthetic. For the evaluation I wrote one fixed set of {baseline.tickets} hard tickets
          that neither version had seen: slang, typos, mixed issues, single-home &ldquo;no
          internet&rdquo; tickets that look like outages, and {baseline.unclear_tickets} vague
          one-liners where the right answer is &ldquo;ask a person&rdquo;.
        </p>
        <p className="text-sm text-muted">
          The labels were written by me with AI help and have not been independently reviewed, so
          treat small differences between versions with caution.
        </p>
      </Section>

      <Section heading="Results">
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
                  <td className="py-3">{llm ? value(llm) : "Not run yet"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {/* TODO(Ufedo): run `python eval.py --llm` in the telecom-ticket-triage-agent repo (needs
            ANTHROPIC_API_KEY), copy results/eval_results.json to data/triage/eval-results.json,
            then fill in the v2 failure analysis below from results/predictions_llm_agent.csv. */}
        {!llm && (
          <p className="rounded-xl border border-accent p-4 text-sm">
            <strong>The Claude agent has not been scored yet.</strong> The evaluation harness is
            built and the baseline numbers above are measured. The agent&apos;s numbers will be
            added from one run of the same script, not estimated.
          </p>
        )}
        <h3 className="h3 pt-4">Where the baseline fails</h3>
        <p>
          Of the 99 clear tickets, the baseline got 17 wrong (from {baseline.run_at}). The pattern
          is consistent: it cannot tell a one-home fault from an area outage. Nine technical
          tickets such as &ldquo;no internet at all, only my house, neighbour is fine&rdquo;
          were called outages. Two of those were auto-routed to Network Operations (at 84% and 66%
          confidence). The other seven fell below its 60% floor and went to a person, but still
          carried an urgent flag.
        </p>
        <p>
          It scores 100% outage recall, but that is partly because it calls many things outages:
          {" "}{baseline.false_urgent_count} tickets that were not outages were flagged urgent.
          Only {pct(baseline.auto_routed_pct)} of clear tickets were routed without a person
          looking, so most of its accuracy comes from handing tickets off. Errors on technical
          tickets that use unusual words (&ldquo;IPv6&rdquo;, &ldquo;VPN&rdquo;, &ldquo;router
          login&rdquo;) were labelled account or billing.
        </p>
        <Shot
          src="/images/triage/messy-results.webp"
          alt="Terminal output of the v1 model showing 1.00 on 200 clean test tickets and all 12 hand-picked messy tickets marked OK"
          width={587}
          height={507}
          caption="v1 on its own small test sets: perfect, and a poor guide to the harder set above."
        />
      </Section>

      <Section heading="How far to trust this">
        <ul className="list-disc space-y-3 pl-5 marker:text-accent">
          <li>The data, the knowledge base and the customer are synthetic. Accuracy on real tickets would likely be lower.</li>
          <li>The {baseline.tickets} evaluation tickets and their labels are mine. A set labelled by the support team would be a stronger test.</li>
          <li>The v1 test scores of 100% came from the same templates as its training data and said very little. That is why I built the harder set.</li>
          <li>Routing time and duplicate tickets were targets. I have not measured them.</li>
          <li>The demo&apos;s daily limit means I could not test it at scale. Cost and speed come from the evaluation run, not from the demo.</li>
        </ul>
      </Section>

      <Section heading="Lessons">
        <ul className="list-disc space-y-3 pl-5 marker:text-accent">
          <li>A perfect score is a reason to check the test, not to celebrate.</li>
          <li>Test input has to look like what customers really type.</li>
          <li>
            A fallback needs checking end to end. In v1, unsure tickets went to a person but still
            got a category-specific reply, so I changed it to a general one. v2 keeps that rule in
            code.
          </li>
          <li>Check that a public dataset matches the domain before building on it.</li>
        </ul>
      </Section>

      <Section heading="The v1 baseline demo">
        <p>These are screenshots of the original Streamlit demo, which runs the baseline model only.</p>
        {/* TODO(Ufedo): replace these with clean screenshots or a short loop of the new demo above,
            captured once ANTHROPIC_API_KEY is set. They are not faked here. */}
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
          <li>Score the Claude agent and publish its failures next to the baseline&apos;s.</li>
          <li>Compare a cheaper, faster model on the same set.</li>
          <li>Test on real, labelled tickets, with the same fixed set for every version.</li>
          <li>Connect to the Zendesk API and track the four target metrics.</li>
        </ul>
        <p className="pt-4">
          <a href={site.repo} className="btn" target="_blank" rel="noopener noreferrer">
            View the code on GitHub
          </a>
        </p>
      </Section>
    </article>
  );
}
