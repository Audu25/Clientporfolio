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

export type TriageResult = {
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

function toHuman(started: number, reasoning: string): TriageResult {
  return {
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
  }
  return toHuman(started, "The agent could not reach a decision, so a person should read this ticket.");
}
