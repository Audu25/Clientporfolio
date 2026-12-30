import type { Metadata } from "next";
import Link from "next/link";
import FlowDiagram, { FlowLegend } from "@/components/FlowDiagram";
import RepoProof from "@/components/RepoProof";
import { platformFlow } from "@/lib/flows";
import { platformProof } from "@/lib/proof";
import { site } from "@/lib/site";

const title = "Platform Engineering IDP";
const description =
  "Case study: an internal developer platform for AWS EKS with self-service onboarding, promotion by pull request, admission policy tests and a rollback drill in CI. Personal project, not deployed to AWS.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: site.platformStudy },
  openGraph: { type: "article", title, description, url: site.platformStudy, images: ["/opengraph-image"] },
};

const docs = (path: string) => `${site.platformRepo}/blob/main/docs/${path}`;

const headline = [
  { figure: "188", label: "admission policy tests, run in CI" },
  { figure: "19 / 19", label: "known violations refused by a real Kubernetes API server" },
  { figure: "3", label: "environments, each promoted by pull request" },
  { figure: "10", label: "decision records explaining the trade-offs" },
];

const decisions = [
  {
    name: "Promote the same image, never rebuild it",
    text: "CI publishes a scanned image by digest. Promotion copies that digest to the next environment, and CI checks the Git history to prove production only runs what staging ran first.",
    href: docs("adr/0002-deploy-by-digest-promote-by-copy.md"),
  },
  {
    name: "Keep deployment state in Git",
    text: "One small file per service and environment says which image runs. Changing it deploys and reverting it rolls back, so recovery is a step the team already knows.",
    href: docs("adr/0001-deployment-state-in-this-repository.md"),
  },
  {
    name: "Give each service its own AWS identity",
    text: "Each service can read only its own secrets, and the secrets controller has no secret access of its own.",
    href: docs("adr/0007-secrets-controller-without-secret-access.md"),
  },
  {
    name: "Share one cluster between environments",
    text: "Using namespaces instead of three clusters saves roughly two thirds of the fixed cost. The price is that a cluster-wide failure would hit every environment.",
    href: docs("adr/0009-environments-as-namespaces.md"),
  },
];

const evidence = [
  ["Run on a real Kubernetes API server, in CI", "The service starts under restricted Pod Security. A secret rotates into the pod without a restart. A failed release keeps serving and rolls back. All 19 violation fixtures are refused."],
  ["Checked offline, in CI", "188 admission policy tests, alert unit tests, a rollback drill, chart rendering against pinned versions and Terraform validation. The suites include cases that must fail, to show the checks work."],
  ["Not run yet", "Nothing has been applied to AWS. Argo CD, the observability stack, External Secrets and Backstage have been rendered and validated, never started."],
];

function Section({ heading, children }: { heading: string; children: React.ReactNode }) {
  return (
    <section className="mt-14">
      <h2 className="h2">{heading}</h2>
      <div className="mt-5 space-y-4">{children}</div>
    </section>
  );
}

export default function PlatformCaseStudy() {
  return (
    <article className="wrap max-w-3xl! py-12 sm:py-16">
      <Link href="/#work" className="link text-sm">
        Back to work
      </Link>
      <h1 className="h1 mt-6">{title}</h1>
      <p className="mt-5 text-lg">
        A developer fills in one form and gets a repository, a pipeline, a catalog entry and a
        deployment. The platform looks after the cluster, the release path, monitoring and security
        policy.
      </p>
      <p className="mt-3 text-sm font-semibold uppercase tracking-wide text-muted">
        Personal project · tested in CI, not deployed to AWS
      </p>

      <dl className="mt-8 grid grid-cols-2 gap-6 rounded-[17px] border border-line bg-panel p-6 sm:grid-cols-4 sm:p-8">
        {headline.map((item) => (
          <div key={item.label} className="flex flex-col-reverse justify-end">
            <dt className="mt-1 text-sm text-muted">{item.label}</dt>
            <dd className="font-display text-4xl text-accent">{item.figure}</dd>
          </div>
        ))}
      </dl>
      <div className="mt-8">
        <RepoProof proof={platformProof} />
      </div>

      <Section heading="The problem">
        <p>
          Without a platform, every new service repeats the same setup: a repository, a pipeline,
          cloud permissions, monitoring and security rules. Each copy drifts, and safety depends on
          who set it up. This project puts that work in one place, so the easy route is also the
          safe one.
        </p>
      </Section>

      <Section heading="Architecture">
        <figure className="rounded-[17px] border border-line bg-panel p-4 sm:p-8">
          <FlowDiagram flow={platformFlow} id="platform" />
          <FlowLegend />
          <figcaption className="mt-4 text-sm text-muted">
            The full design. The evidence section below says which parts have been run.
          </figcaption>
        </figure>
      </Section>

      <Section heading="Key decisions">
        <dl className="border-t border-line">
          {decisions.map((decision) => (
            <div key={decision.name} className="border-b border-line py-4">
              <dt className="font-semibold">{decision.name}</dt>
              <dd className="mt-1">
                {decision.text}{" "}
                <a href={decision.href} className="link" target="_blank" rel="noopener noreferrer">
                  Decision record<span className="sr-only">: {decision.name}</span>
                </a>
              </dd>
            </div>
          ))}
        </dl>
      </Section>

      <Section heading="What has been tested">
        <dl className="border-t border-line">
          {evidence.map(([name, text]) => (
            <div key={name} className="grid gap-1 border-b border-line py-4 sm:grid-cols-[200px_1fr] sm:gap-6">
              <dt className="font-semibold text-accent">{name}</dt>
              <dd>{text}</dd>
            </div>
          ))}
        </dl>
        <p>
          The{" "}
          <a href={docs("validation.md")} className="link" target="_blank" rel="noopener noreferrer">
            validation record
          </a>{" "}
          lists every claim, how it was checked and what was not.
        </p>
      </Section>

      <Section heading="Limitations">
        <ul className="list-disc space-y-3 pl-5 marker:text-accent">
          <li>It has no users and has never run on AWS, so there are no adoption or uptime figures.</li>
          <li>There are no network policies and no image signing.</li>
          <li>Monitoring data would not survive a restart, because its storage is temporary.</li>
          <li>Rollback is a manual step: a person reverts the promotion.</li>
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
