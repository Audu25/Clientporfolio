import { after } from "next/server";
import { clientIp, isSameOrigin } from "@/lib/request";
import { emailNewReview } from "@/lib/review-email";
import { MAX_EMAIL_CHARS, MAX_FIELD_CHARS, MAX_REVIEW_CHARS, MIN_REVIEW_CHARS } from "@/lib/review-limits";
import { addPendingReview, hasStorage, overReviewLimit, type NewReview } from "@/lib/reviews";
import { site } from "@/lib/site";

const unavailable = `Reviews are unavailable right now. Please email ${site.email}.`;

function fail(status: number, error: string) {
  return Response.json({ error }, { status });
}

// Returns the cleaned review, or a message saying what to fix.
function parseReview(body: Record<string, unknown>): NewReview | string {
  const field = (key: string) => {
    const value = body[key] ?? "";
    return typeof value === "string" ? value.replace(/\r\n?/g, "\n").trim() : null;
  };
  const name = field("name");
  const role = field("role");
  const company = field("company");
  const email = field("email");
  const text = field("text");
  const { rating, consent } = body;

  if (!name || name.length > MAX_FIELD_CHARS) return `Please enter your name (up to ${MAX_FIELD_CHARS} characters).`;
  if (role === null || company === null || role.length > MAX_FIELD_CHARS || company.length > MAX_FIELD_CHARS) {
    return `Please keep role and company under ${MAX_FIELD_CHARS} characters each.`;
  }
  if (!email || email.length > MAX_EMAIL_CHARS || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return "Please enter a valid email address.";
  }
  if (typeof rating !== "number" || !Number.isInteger(rating) || rating < 1 || rating > 5) {
    return "Please choose a rating from 1 to 5 stars.";
  }
  if (!text || text.length < MIN_REVIEW_CHARS || text.length > MAX_REVIEW_CHARS) {
    return `Please write between ${MIN_REVIEW_CHARS} and ${MAX_REVIEW_CHARS} characters.`;
  }
  if (consent !== true) return "Please tick the box to agree that your review can be shown.";

  return { name, role, company, email, rating, text };
}

export async function POST(request: Request) {
  if (!hasStorage) return fail(503, unavailable);
  if (!isSameOrigin(request)) return fail(403, unavailable);

  const raw = await request.text();
  if (raw.length > 10_000) return fail(413, "That review is too long.");
  let body: unknown;
  try {
    body = JSON.parse(raw);
  } catch {
    return fail(400, "That review could not be read.");
  }
  if (typeof body !== "object" || body === null) return fail(400, "That review could not be read.");
  const fields = body as Record<string, unknown>;

  // Only bots fill the hidden field. Answer as if it worked and keep nothing.
  if (fields.leave_blank) return Response.json({ ok: true });

  const review = parseReview(fields);
  if (typeof review === "string") return fail(400, review);

  try {
    if (await overReviewLimit(clientIp(request.headers))) {
      return fail(429, `You've reached today's review limit. Please email ${site.email}.`);
    }
    const saved = await addPendingReview(review);
    if (!saved) return fail(503, unavailable);
    after(() => emailNewReview(saved));
  } catch (error) {
    console.error("Could not save review", error);
    return fail(503, unavailable);
  }
  return Response.json({ ok: true });
}
