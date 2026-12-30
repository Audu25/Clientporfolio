import type { Flow } from "@/components/FlowDiagram";
import { MAX_MESSAGE_CHARS, MAX_QUESTIONS_PER_DAY } from "@/lib/chat-limits";

// Each diagram describes code that exists in the project's repository. Check it there before editing.

export const triageFlow: Flow = {
  label:
    "Architecture: a ticket arrives through a mock Zendesk webhook or the API. Personal data is redacted. Keyword rules or the Claude agent propose a decision, using a knowledge base of approved policies. Guards in code then make outages urgent and send anything unclear, below 60% confidence or failed to a person. Confident tickets go to a team with a drafted reply. The rest wait in a human-review queue. Every decision is written to an audit log holding redacted text only.",
  rows: [
    [{ title: "Ticket arrives", detail: ["Mock Zendesk webhook, or the API"] }],
    [{ title: "Redact personal data", detail: ["Before the model, the logs and storage"], kind: "guard" }],
    [
      { title: "Propose a decision", detail: ["Claude agent with tools,", "or offline keyword rules"] },
      { title: "Knowledge base", detail: ["Approved policies the", "draft reply can use"], kind: "data" },
    ],
    [{ title: "Apply the safety rules", detail: ["Outage: always urgent", "Unclear, under 60% confidence or an error: to a person"], kind: "guard" }],
    [
      { title: "Route to a team", detail: ["With a drafted", "first reply"] },
      { title: "Human-review queue", detail: ["Approve, correct or reject;", "customer gets a safe reply"], kind: "person" },
    ],
    [{ title: "Audit log and metrics", detail: ["Redacted text, decision, guards, cost and latency"], kind: "data" }],
  ],
};

export const askFlow: Flow = {
  label:
    "Architecture: a visitor asks a question in the chat panel. Code checks that the facts file is approved, then the request's origin, length and daily limits. Claude answers using only the facts file, which is kept in the repository. The answer streams back to the visitor. If the facts do not cover the question, or the call fails, the visitor is pointed to Ufedo's email.",
  rows: [
    [{ title: "Visitor asks a question", detail: ["Chat panel on this site"] }],
    [{ title: "Check the facts are approved", detail: ["Off until every line is signed off"], kind: "guard" }],
    [{ title: "Check the request", detail: [`Same site, ${MAX_MESSAGE_CHARS} characters, ${MAX_QUESTIONS_PER_DAY} questions a day`], kind: "guard" }],
    [
      { title: "Claude writes an answer", detail: ["Told to use only", "the approved facts"] },
      { title: "Facts file", detail: ["data/profile.md,", "versioned in Git"], kind: "data" },
    ],
    [
      { title: "Answer streams back", detail: ["The site does not", "store the chat"] },
      { title: "Email Ufedo", detail: ["When the facts do not", "cover it, or a call fails"], kind: "person" },
    ],
  ],
};

export const platformFlow: Flow = {
  label:
    "Architecture: a developer fills in a Backstage form, which creates a service repository and an onboarding pull request. CI tests, scans and publishes the image by digest to Amazon ECR. A reviewed pull request promotes that digest from dev to staging to production. The Git repository records which digest runs where. Argo CD syncs it to the cluster, where Kyverno admission policy refuses unsafe workloads. The service runs on EKS and sends telemetry to Prometheus, Loki, Tempo and Grafana.",
  rows: [
    [{ title: "Developer fills in a form", detail: ["Backstage creates the repository and pipeline"] }],
    [
      { title: "CI: test and scan", detail: ["High-severity findings", "fail the build"], kind: "guard" },
      { title: "Amazon ECR", detail: ["Images, stored", "by digest"], kind: "data" },
    ],
    [{ title: "Promotion pull request", detail: ["Reviewed: dev, then staging, then production"], kind: "person" }],
    [{ title: "Git holds what runs where", detail: ["Revert the commit to roll back"], kind: "data" }],
    [{ title: "Argo CD syncs the cluster" }],
    [{ title: "Kyverno admission policy", detail: ["Refuses unsafe images, pods and secret access"], kind: "guard" }],
    [
      { title: "Service on EKS", detail: ["Its own AWS identity", "and secrets"] },
      { title: "Telemetry", detail: ["Prometheus, Loki,", "Tempo and Grafana"], kind: "data" },
    ],
  ],
};
