import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { site } from "@/lib/site";

const title = "Telecom Ticket Triage Agent";
const description =
  "Case study: an agent that sorts, prioritises and routes support tickets, from discovery to working demo, on synthetic data.";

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

const pipeline = [
  ["Classify", "Outage, technical, billing or account."],
  ["Prioritise", "Outages are marked urgent so they jump the queue."],
  ["Route", "Each category goes to its own team."],
  ["Draft", "A first reply for a support agent to check."],
  ["Safety net", "Below 60% confidence, a person reviews it and the reply stays general."],
];

function Section({ heading, children }: { heading: string; children: React.ReactNode }) {
  return (
    <section className="mt-14">
      <h2 className="font-display text-3xl uppercase">{heading}</h2>
      <div className="mt-4 space-y-4">{children}</div>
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
        className="mx-auto h-auto w-full max-w-[600px] rounded-xl border border-line"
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
      <h1 className="mt-6 font-display text-4xl font-medium uppercase leading-tight sm:text-6xl">
        {title}
      </h1>
      <p className="mt-5 text-lg">
        Support staff were reading every ticket by hand, and outages waited behind password
        resets. I built an agent to sort and route them.
      </p>
      <p className="mt-6 rounded-xl border border-accent p-4 text-sm">
        <strong>This is a simulated engagement.</strong> The customer, including its head of
        support &ldquo;Dana&rdquo;, is fictional, and every ticket is synthetic. No real customer
        or company data was used, and nothing here has run in a live support team.
      </p>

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
          <strong>In:</strong> classify tickets, flag outages, draft a first reply.
        </p>
        <p>
          <strong>Out:</strong> live Zendesk integration and non-English tickets.
        </p>
      </Section>

      <Section heading="What I built">
        <ol className="border-t border-line">
          {pipeline.map(([step, text]) => (
            <li key={step} className="grid gap-1 border-b border-line py-3 sm:grid-cols-[140px_1fr]">
              <span className="font-semibold text-accent">{step}</span>
              <span>{text}</span>
            </li>
          ))}
        </ol>
        <p>
          Python, pandas and scikit-learn, with a Streamlit demo. The classifier is logistic
          regression over pieces of words (character TF-IDF). It is not a large language model,
          and the replies are fixed templates.
        </p>
        <Shot
          src="/images/triage/outage-demo.webp"
          alt="Demo result: outage, urgent, 89% confidence, routed to Network Operations with a draft reply"
          width={747}
          height={802}
          caption="An outage is flagged urgent and routed to Network Operations."
        />
      </Section>

      <Section heading="Data">
        <p>
          The public dataset I found turned out to be about online shopping, not telecom. I
          generated 1,000 synthetic telecom tickets instead, 250 for each category.
        </p>
      </Section>

      <Section heading="Results">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-line">
                <th scope="col" className="py-2 pr-4">Version</th>
                <th scope="col" className="py-2 pr-4">Clean test tickets</th>
                <th scope="col" className="py-2">Messy tickets</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b border-line">
                <th scope="row" className="py-3 pr-4 font-medium">First model</th>
                <td className="py-3 pr-4">100%</td>
                <td className="py-3">50% (2 of 4)</td>
              </tr>
              <tr className="border-b border-line">
                <th scope="row" className="py-3 pr-4 font-medium">Improved model</th>
                <td className="py-3 pr-4">100%</td>
                <td className="py-3">100% (12 of 12)</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          The first model had learned template wording instead of meaning. I added slang, typos
          and varied phrasing to the training data and switched to matching pieces of words, so
          misspellings still count.
        </p>
        <Shot
          src="/images/triage/messy-results.webp"
          alt="Terminal output showing 1.00 on 200 clean test tickets and all 12 messy tickets marked OK"
          width={587}
          height={507}
          caption="The improved model on the clean split and the 12 messy tickets."
        />
      </Section>

      <Section heading="How far to trust this">
        <ul className="list-disc space-y-3 pl-5 marker:text-accent">
          <li>The data is synthetic. Accuracy on real tickets would likely be lower.</li>
          <li>
            The two messy scores come from different sets, 4 tickets and then 12, so they are not
            a like-for-like comparison.
          </li>
          <li>
            The clean test tickets were generated from the same templates as the training
            tickets, so 100% there says very little.
          </li>
          <li>Routing time and duplicate tickets were targets. I have not measured them.</li>
        </ul>
      </Section>

      <Section heading="Lessons">
        <ul className="list-disc space-y-3 pl-5 marker:text-accent">
          <li>A perfect score is a reason to check the test, not to celebrate.</li>
          <li>Test input has to look like what customers really type.</li>
          <li>
            A fallback needs checking end to end. Unsure tickets went to a person but still got a
            category-specific reply, so I changed it to a general one.
          </li>
          <li>Check that a public dataset matches the domain before building on it.</li>
        </ul>
        <Shot
          src="/images/triage/hello-demo.webp"
          alt="Demo result for the word hello: 34% confidence, sent to human review with a general reply"
          width={842}
          height={875}
          caption="A vague ticket goes to a person instead of being guessed."
        />
      </Section>

      <Section heading="Next steps">
        <ul className="list-disc space-y-2 pl-5 marker:text-accent">
          <li>Finish the Docker setup and GitHub Actions pipeline.</li>
          <li>Test on real, labelled tickets, using one fixed messy set for every version.</li>
          <li>Connect to the Zendesk API and track the four target metrics.</li>
          <li>Try a large language model for replies, and compare quality and cost.</li>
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
