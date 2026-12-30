import { site } from "@/lib/site";

// Counts and commands are copied from the repositories. Re-check them when a repository changes.
export type Proof = {
  repo: string;
  /** Workflow file on main whose badge to show. Leave out until it has passed on main. */
  workflow?: string;
  tests: string;
  command: string;
  commandLabel: string;
};

export const triageProof: Proof = {
  repo: site.repo,
  // TODO(Ufedo): once the CI pull request on the triage repo is merged and green on main, set
  // workflow: "ci.yml". The badge appears and the case study starts describing the CI gate.
  tests: "17 tests",
  command: "python eval.py",
  commandLabel: "Run the eval",
};

export const platformProof: Proof = {
  repo: site.platformRepo,
  workflow: "ci.yaml",
  tests: "188 policy tests",
  command: "bash platform/scripts/test-policies.sh",
  commandLabel: "Run the policy tests",
};

export const askProof: Proof = {
  repo: site.siteRepo,
  workflow: "ci.yml",
  tests: "9 tests",
  command: "npm test",
  commandLabel: "Run the tests",
};
