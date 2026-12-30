// Reads the measured eval results. data/triage/eval-results.json is a copy of
// results/eval_results.json from the telecom-ticket-triage-agent repo.
import results from "@/data/triage/eval-results.json";

export type EvalRun = {
  tickets: number;
  clear_tickets: number;
  unclear_tickets: number;
  accuracy_pct: number;
  accuracy_when_auto_routed_pct: number;
  auto_routed_pct: number;
  outage_recall_pct: number;
  outages_in_set: number;
  false_urgent_count: number;
  unclear_sent_to_human_pct: number;
  cost_per_ticket_usd: number;
  latency_median_s: number;
  latency_p95_s: number;
  run_at: string;
  model?: string;
};

const data = results as { baseline_logreg: EvalRun; llm_agent?: EvalRun };

export const baseline = data.baseline_logreg;
// The Claude agent. Stays undefined until `python eval.py --llm` has been run and its results copied in.
export const llm = data.llm_agent;

export const pct = (n: number) => `${n.toFixed(1)}%`;
export const usd = (n: number) => (n === 0 ? "$0" : `$${n.toFixed(4)}`);
export const secs = (n: number) => (n < 0.01 ? "about 1 ms" : `${n.toFixed(1)} s`);

/** The run the site leads with: the Claude agent once it is scored, the first model until then. */
export const headlineRun = llm ?? baseline;
const caught = Math.round((headlineRun.outage_recall_pct * headlineRun.outages_in_set) / 100);

export const headlineStats = [
  { figure: `${headlineRun.outage_recall_pct}%`, label: `of outages caught (${caught} of ${headlineRun.outages_in_set})` },
  { figure: `${headlineRun.accuracy_when_auto_routed_pct}%`, label: "accuracy when it routes by itself" },
  { figure: `${headlineRun.auto_routed_pct}%`, label: "of clear tickets routed without a person" },
  ...(llm
    ? [
        { figure: usd(llm.cost_per_ticket_usd), label: "cost per ticket" },
        { figure: secs(llm.latency_p95_s), label: "95th percentile response time" },
      ]
    : []),
  { figure: `${headlineRun.accuracy_pct}%`, label: `category accuracy on ${headlineRun.clear_tickets} clear tickets, against a 90% target` },
];
