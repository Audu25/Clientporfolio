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
// Stays undefined until `python eval.py --llm` has been run and its results copied in.
export const llm = data.llm_agent;
