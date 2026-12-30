import { clientIp, isSameOrigin } from "@/lib/request";
import { site } from "@/lib/site";
import { MAX_TICKET_CHARS, MAX_TRIAGES_PER_DAY, triageWithFallback } from "@/lib/triage";

export const maxDuration = 60;

const DAY = 24 * 60 * 60 * 1000;
// Held in memory, so each server instance counts separately and a redeploy resets it.
// The hard ceiling on cost is the spend limit set in the Claude Console.
const MAX_PER_INSTANCE_PER_DAY = 200;
const visitors = new Map<string, { count: number; reset: number }>();
let total = { count: 0, reset: 0 };

function overLimit(ip: string, cookieCount: number) {
  const now = Date.now();
  if (now > total.reset) {
    total = { count: 0, reset: now + DAY };
    visitors.clear();
  }
  const visitor = visitors.get(ip) ?? { count: cookieCount, reset: now + DAY };
  if (now > visitor.reset) Object.assign(visitor, { count: 0, reset: now + DAY });
  visitors.set(ip, visitor);

  if (Math.max(visitor.count, cookieCount) >= MAX_TRIAGES_PER_DAY) return true;
  if (total.count >= MAX_PER_INSTANCE_PER_DAY) return true;
  visitor.count += 1;
  total.count += 1;
  return false;
}

function fail(status: number, error: string) {
  return Response.json({ error }, { status });
}

export async function POST(request: Request) {
  const unavailable = `The demo is unavailable right now. Please email ${site.email}.`;
  // No ANTHROPIC_API_KEY is not an error: triageWithFallback serves the
  // deterministic offline baseline demo instead. Adding the key in Vercel
  // upgrades the same endpoint to the Claude agent with no code change.
  if (!isSameOrigin(request)) return fail(403, unavailable);

  const text = await request.text();
  if (text.length > 5_000) return fail(413, "That ticket is too long.");
  let ticket: unknown;
  try {
    ticket = (JSON.parse(text) as { ticket?: unknown }).ticket;
  } catch {
    return fail(400, "That ticket could not be read.");
  }
  if (typeof ticket !== "string" || !ticket.trim() || ticket.length > MAX_TICKET_CHARS) {
    return fail(400, `Please enter a ticket of up to ${MAX_TICKET_CHARS} characters.`);
  }

  const ip = clientIp(request.headers);
  const cookieCount = Number(/(?:^|;\s*)triage_count=(\d+)/.exec(request.headers.get("cookie") ?? "")?.[1] ?? 0);
  if (overLimit(ip, cookieCount)) {
    return fail(429, `You've reached today's demo limit of ${MAX_TRIAGES_PER_DAY} tickets. The code is on GitHub.`);
  }

  try {
    const result = await triageWithFallback(ticket.trim(), request.signal);
    const secure = process.env.NODE_ENV === "production" ? "; Secure" : "";
    return Response.json(result, {
      headers: {
        "Cache-Control": "no-store",
        "Set-Cookie": `triage_count=${cookieCount + 1}; Path=/api/triage; Max-Age=86400; HttpOnly; SameSite=Strict${secure}`,
      },
    });
  } catch {
    return fail(499, unavailable);
  }
}
