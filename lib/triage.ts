// Server only. The same agent as llm_agent.py in the telecom-ticket-triage-agent repo:
// the prompt and knowledge base in data/triage/ are copies of that repo's agent_config/.
import Anthropic from "@anthropic-ai/sdk";
import { readFileSync } from "node:fs";
import { join } from "node:path";

import { MAX_TICKET_CHARS } from "@/lib/triage-limits";
export { MAX_TICKET_CHARS };
export const MAX_TRIAGES_PER_DAY = 8;
const CONFIDENCE_FLOOR = 0.6;
const MAX_TURNS = 4;
const MODEL = process.env.TRIAGE_MODEL || "claude-opus-5-5";

type Article = { id: string; title: string; keywords: string[]; text: string };

const dir = join(process.cwd(), "data", "triage");
const SYSTEM = readFileSync(join(dir, "system_prompt.md"), "utf8");
const KB = JSON.parse(readFileSync(join(dir, "kb.json"), "utf8")) as Article[];

const TEAMS = {
  outage: "Network Operations",
  technical: "Tech Support",
  billing: "Billing Team",
  account: "Account Services",
  unclear: "Human review",
} as const;
type Category = keyof typeof TEAMS;

const GENERIC_REPLY =
  "Hi, thanks for reaching out. A member of our team will review your message and get back to you shortly.";

const TOOLS: Anthropic.Tool[] = [
  {
    name: "search_knowledge_base",
    description: "Search the support knowledge base. Returns up to 3 articles whose policy you may cite in the reply.",
    input_schema: {
      type: "object",
      properties: { query: { type: "string", description: "Short search phrase." } },
      required: ["query"],
      additionalProperties: false,
    },
    strict: true,
  },
  {
    name: "submit_triage",
    description: "Submit the final triage decision. Call exactly once.",
    input_schema: {
      type: "object",
      properties: {
        category: { type: "string", enum: ["outage", "technical", "billing", "account", "unclear"] },
        priority: { type: "string", enum: ["urgent", "normal"] },
        confidence: { type: "number", description: "Probability 0 to 1 that the category is right." },
        reasoning: { type: "string", description: "One sentence, for the support agent." },
        kb_articles_used: { type: "array", items: { type: "string" } },
        draft_reply: { type: "string" },
      },
      required: ["category", "priority", "confidence", "reasoning", "kb_articles_used", "draft_reply"],
      additionalProperties: false,
    },
    strict: true,
  },
];

function searchKb(query: string) {
  const q = query.toLowerCase();
  const words = new Set(q.match(/[a-z0-9']+/g) ?? []);
  return KB.map((article) => {
    const hay = [article.title, article.text, ...article.keywords].join(" ").toLowerCase();
    let score = 0;
    for (const w of words) if (w.length > 2 && hay.includes(w)) score += article.keywords.includes(w) ? 2 : 1;
    for (const k of article.keywords) if (k.includes(" ") && q.includes(k)) score += 3;
    return { score, article };
  })
    .filter((s) => s.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 3)
    .map(({ article }) => ({ id: article.id, title: article.title, text: article.text }));
}

export type TriageProvider = "claude" | "offline-baseline";

export type TriageResult = {
  provider: TriageProvider;
  category: Category;
  priority: "urgent" | "normal";
  confidence: number;
  route_to: string;
  draft_reply: string;
  reasoning: string;
  kb_articles_used: string[];
  human_review: boolean;
  seconds: number;
};

function toHuman(started: number, reasoning: string, provider: TriageProvider = "claude"): TriageResult {
  return {
    provider,
    category: "unclear",
    priority: "normal",
    confidence: 0,
    route_to: "Human review",
    draft_reply: GENERIC_REPLY,
    reasoning,
    kb_articles_used: [],
    human_review: true,
    seconds: (Date.now() - started) / 1000,
  };
}

export async function triage(ticket: string, signal?: AbortSignal): Promise<TriageResult> {
  const started = Date.now();
  const client = new Anthropic({ timeout: 25_000, maxRetries: 1 });
  const messages: Anthropic.MessageParam[] = [{ role: "user", content: `<ticket>\n${ticket}\n</ticket>` }];

  try {
    for (let turn = 0; turn < MAX_TURNS; turn++) {
      const response = await client.messages.create(
        {
          model: MODEL,
          max_tokens: 2000,
          output_config: { effort: "low" },
          system: [{ type: "text", text: SYSTEM, cache_control: { type: "ephemeral" } }],
          tools: TOOLS,
          messages,
        },
        { signal },
      );
      if (response.stop_reason === "refusal") return toHuman(started, "The model declined this ticket.");

      const calls = response.content.filter((b): b is Anthropic.ToolUseBlock => b.type === "tool_use");
      const final = calls.find((c) => c.name === "submit_triage");
      if (final) {
        const d = final.input as {
          category: Category;
          priority: "urgent" | "normal";
          confidence: number;
          reasoning: string;
          kb_articles_used: string[];
          draft_reply: string;
        };
        const confidence = Math.max(0, Math.min(1, Number(d.confidence)));
        const low = confidence < CONFIDENCE_FLOOR || d.category === "unclear" || !(d.category in TEAMS);
        return {
          provider: "claude",
          category: d.category,
          priority: d.category === "outage" ? "urgent" : d.priority,
          confidence: Math.round(confidence * 100) / 100,
          route_to: low ? "Human review" : TEAMS[d.category],
          draft_reply: low ? GENERIC_REPLY : d.draft_reply,
          reasoning: d.reasoning,
          kb_articles_used: d.kb_articles_used,
          human_review: low,
          seconds: (Date.now() - started) / 1000,
        };
      }
      if (calls.length === 0) break;

      messages.push({ role: "assistant", content: response.content });
      messages.push({
        role: "user",
        content: calls.map((c) => ({
          type: "tool_result" as const,
          tool_use_id: c.id,
          content: JSON.stringify(
            c.name === "search_knowledge_base"
              ? searchKb(String((c.input as { query?: unknown }).query ?? ""))
              : { error: "unknown tool" },
          ),
        })),
      });
    }
  } catch (error) {
    if (signal?.aborted) throw error;
    console.error("Triage request failed", error instanceof Anthropic.APIError ? error.status : error);
    throw error;
  }
  throw new Error("Claude agent did not submit a triage decision");
}

// ---------------------------------------------------------------------------
// Offline deterministic provider.
//
// The same provider-abstraction story as the production service: the demo
// must work with no API key, no network and no spend. Keyword scoring picks
// a category, then exactly the same guards as the Claude path run in code:
// outage is always urgent; low confidence or unclear goes to a human with
// the general reply. It is deliberately simple and is labelled as the
// offline baseline in the UI — it is not the Claude agent and no eval
// figures are claimed for this keyword version.
// ---------------------------------------------------------------------------

const SIGNALS: Record<Exclude<Category, "unclear">, [RegExp, number][]> = {
  outage: [
    [/\b(whole|entire) (street|road|area|building|block|estate|town|village)\b/, 4],
    [/\b(neighbours?|neighbors?) (too|also|are|have|is)\b/, 3],
    [/\b(area|street|network|service) (outage|down|failure)\b/, 4],
    [/\b(no|lost|without) (internet|wifi|wi-fi|broadband|connection|service|signal)\b/, 2],
    [/\b(internet|wifi|wi-fi|broadband|connection|service) (is |has been |went )?(down|out|off|dead)\b/, 2],
    [/\boutage\b/, 3],
    [/\beveryone\b.*\b(down|no internet|offline)\b/, 3],
  ],
  technical: [
    [/\b(router|modem|hub) (lights?|blinking|flashing|red|orange|amber|restart|reboot)/, 3],
    [/\b(slow|buffering|dropping|disconnects?|intermittent|lag|latency|speed)\b/, 2],
    [/\b(only my|just my|my house only|neighbour is fine|neighbor is fine)\b/, 4],
    [/\b(error code|firmware|ethernet|cable|socket|line test|engineer visit)\b/, 2],
    [/\b(no internet|internet (is )?down|wifi (is )?down)\b/, 1],
  ],
  billing: [
    [/\b(charged|charge|billing|bill|invoice|payment|paid|refund|direct debit)\b/, 3],
    [/\b(2x|twice|double|duplicate charge|overcharged|price (went )?up)\b/, 3],
    [/\b(£|\$)\s?\d/, 2],
  ],
  account: [
    [/\b(password|locked out|log ?in|sign ?in|reset (email|link)|account|username)\b/, 3],
    [/\b(change (my )?(address|name|email|plan|package)|cancel|upgrade|downgrade|move house|moving)\b/, 3],
    [/\b(new customer|activate|activation|contract)\b/, 2],
  ],
};

const OFFLINE_REPLIES: Record<Exclude<Category, "unclear">, string> = {
  outage:
    "Hi, thanks for reporting this. It looks like a wider outage rather than a fault in your home, so we have flagged it urgent and passed it to Network Operations. We will update you as soon as we have a restoration estimate.",
  technical:
    "Hi, thanks for getting in touch. This looks like a fault affecting your connection specifically, so Tech Support will run line checks and follow up with next steps. If you can, leave the router powered on so the tests can complete.",
  billing:
    "Hi, thanks for flagging this. Our Billing Team will review the charge on your account and confirm what happened before any further payment is taken.",
  account:
    "Hi, thanks for getting in touch. Account Services will help you regain access and check the details held on your account.",
};

export function triageOffline(ticket: string): TriageResult {
  const started = Date.now();
  const text = ticket.toLowerCase();
  const scores = (Object.keys(SIGNALS) as Exclude<Category, "unclear">[]).map((category) => ({
    category,
    score: SIGNALS[category].reduce((sum, [pattern, weight]) => sum + (pattern.test(text) ? weight : 0), 0),
  }));
  // A single-home fault that mentions a fine neighbour is technical, not an outage.
  if (/\b(only my|just my|neighbour is fine|neighbor is fine)\b/.test(text)) {
    const outage = scores.find((s) => s.category === "outage");
    if (outage) outage.score = Math.max(0, outage.score - 3);
  }
  scores.sort((a, b) => b.score - a.score);
  const [best, second] = scores;
  const words = text.split(/[^a-z0-9']+/).filter(Boolean).length;

  if (!best || best.score === 0 || words < 3) {
    return toHuman(
      started,
      "Offline baseline: the ticket does not contain enough signal to route safely, so a person should read it.",
      "offline-baseline",
    );
  }

  const margin = best.score - (second?.score ?? 0);
  const confidence = Math.min(0.95, 0.45 + best.score * 0.07 + margin * 0.06);
  const low = confidence < CONFIDENCE_FLOOR;
  const category = best.category;
  return {
    provider: "offline-baseline",
    category,
    priority: category === "outage" ? "urgent" : "normal",
    confidence: Math.round(confidence * 100) / 100,
    route_to: low ? "Human review" : TEAMS[category],
    draft_reply: low ? GENERIC_REPLY : OFFLINE_REPLIES[category],
    reasoning: low
      ? `Offline baseline: strongest signal is ${category}, but confidence is below the 60% floor, so the guard sends it to a person.`
      : `Offline baseline: keyword signals point to ${category}; deterministic guards applied after classification.`,
    kb_articles_used: low ? [] : searchKb(ticket).map((a) => a.id),
    human_review: low,
    seconds: (Date.now() - started) / 1000,
  };
}

/** Claude when a key is configured and the call succeeds; offline baseline otherwise. */
export async function triageWithFallback(ticket: string, signal?: AbortSignal): Promise<TriageResult> {
  if (!process.env.ANTHROPIC_API_KEY) return triageOffline(ticket);
  try {
    return await triage(ticket, signal);
  } catch (error) {
    if (signal?.aborted) throw error;
    console.error("Claude triage unavailable; serving offline baseline demo");
    return triageOffline(ticket);
  }
}
