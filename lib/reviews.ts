// All review storage. Server only: stored reviews include the reviewer's private email.
import { createHash, randomUUID } from "node:crypto";
import { MAX_REVIEWS_PER_DAY } from "@/lib/review-limits";

export type NewReview = {
  name: string;
  role: string;
  company: string;
  email: string;
  rating: number;
  text: string;
};

export type Review = NewReview & {
  id: string;
  createdAt: string;
  status: "pending" | "approved";
};

export type PublicReview = Omit<Review, "email" | "status">;

const PENDING = "reviews:pending";
const APPROVED = "reviews:approved";

// Stops a flood from many addresses filling the database.
const MAX_PENDING = 200;
const MAX_LOGIN_FAILURES = 5;
const LOGIN_WINDOW_SECONDS = 15 * 60;

const url = process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL;
const token = process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN;

export const hasStorage = Boolean(url && token);

// The reviews section and its nav link stay hidden until this many reviews are approved.
export const MIN_REVIEWS_TO_SHOW = 2;

type Command = (string | number)[];
type Reply = { result?: unknown; error?: string };

async function send(path: string, body: unknown, cache: RequestInit): Promise<unknown> {
  if (!url || !token) throw new Error("Review storage is not configured");
  const response = await fetch(`${url}${path}`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(8000),
    ...cache,
  });
  if (!response.ok) throw new Error(`Review storage returned ${response.status}`);
  return response.json();
}

async function redis(command: Command, cache: RequestInit = { cache: "no-store" }) {
  const reply = (await send("", command, cache)) as Reply;
  if (reply.error) throw new Error(reply.error);
  return reply.result;
}

async function transaction(commands: Command[]) {
  const replies = (await send("/multi-exec", commands, { cache: "no-store" })) as Reply[];
  return replies.map((reply) => {
    if (reply.error) throw new Error(reply.error);
    return reply.result;
  });
}

function newestFirst(values: unknown): Review[] {
  return (values as string[])
    .map((value) => JSON.parse(value) as Review)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

// What the home page shows. Fields are picked one by one so that the email,
// or anything added to Review later, is never sent to the browser by accident.
export async function getPublicReviews(): Promise<PublicReview[]> {
  if (!hasStorage) return [];
  try {
    // Cached until an approval revalidates the home page, or for 10 minutes.
    const values = await redis(["HVALS", APPROVED], { next: { revalidate: 600 } });
    return newestFirst(values).map(({ id, name, role, company, rating, text, createdAt }) => ({
      id,
      name,
      role,
      company,
      rating,
      text,
      createdAt,
    }));
  } catch (error) {
    // A storage outage hides the reviews rather than breaking the home page.
    console.error("Could not load reviews", error);
    return [];
  }
}

export async function getAllReviews() {
  const [pending, approved] = await Promise.all([redis(["HVALS", PENDING]), redis(["HVALS", APPROVED])]);
  return { pending: newestFirst(pending), approved: newestFirst(approved) };
}

export async function addPendingReview(input: NewReview): Promise<Review | null> {
  if (Number(await redis(["HLEN", PENDING])) >= MAX_PENDING) return null;
  const review: Review = { ...input, id: randomUUID(), createdAt: new Date().toISOString(), status: "pending" };
  await redis(["HSET", PENDING, review.id, JSON.stringify(review)]);
  return review;
}

export async function approveReview(id: string) {
  const value = await redis(["HGET", PENDING, id]);
  if (typeof value !== "string") return;
  const review: Review = { ...(JSON.parse(value) as Review), status: "approved" };
  await transaction([
    ["HSET", APPROVED, id, JSON.stringify(review)],
    ["HDEL", PENDING, id],
  ]);
}

export async function rejectReview(id: string) {
  await redis(["HDEL", PENDING, id]);
}

export async function removeReview(id: string) {
  await redis(["HDEL", APPROVED, id]);
}

// Counts an event against a visitor. The IP address is stored only as a hash.
function counter(kind: string, ip: string) {
  const salt = process.env.REVIEWS_ADMIN_SECRET ?? "";
  return `reviews:${kind}:${createHash("sha256").update(`${salt}:${ip}`).digest("hex")}`;
}

async function count(key: string, seconds: number) {
  const [total] = await transaction([
    ["INCR", key],
    ["EXPIRE", key, seconds, "NX"],
  ]);
  return Number(total);
}

export async function overReviewLimit(ip: string) {
  return (await count(counter("rate", ip), 24 * 60 * 60)) > MAX_REVIEWS_PER_DAY;
}

// Every attempt is counted before the password is checked, so parallel guesses
// cannot slip past the limit. A correct password clears the count.
export async function overLoginLimit(ip: string) {
  return (await count(counter("login", ip), LOGIN_WINDOW_SECONDS)) > MAX_LOGIN_FAILURES;
}

export async function clearLoginLimit(ip: string) {
  await redis(["DEL", counter("login", ip)]);
}
