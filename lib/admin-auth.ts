// Server only. A signed, expiring session cookie for /admin.
import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

const COOKIE = "reviews_admin";
const SESSION_SECONDS = 12 * 60 * 60;

export const hasAdmin = Boolean(process.env.REVIEWS_ADMIN_PASSWORD && process.env.REVIEWS_ADMIN_SECRET);

// Compares hashes, so the time taken reveals nothing about length or content.
function safeEqual(a: string, b: string) {
  const hash = (value: string) => createHash("sha256").update(value).digest();
  return timingSafeEqual(hash(a), hash(b));
}

// The password is part of the signature, so changing it ends existing sessions.
function sign(expires: string) {
  return createHmac("sha256", process.env.REVIEWS_ADMIN_SECRET!)
    .update(`${expires}.${process.env.REVIEWS_ADMIN_PASSWORD}`)
    .digest("hex");
}

export function isPassword(value: string) {
  return hasAdmin && safeEqual(value, process.env.REVIEWS_ADMIN_PASSWORD!);
}

export async function isAdmin() {
  if (!hasAdmin) return false;
  const [expires, signature] = (await cookies()).get(COOKIE)?.value.split(".") ?? [];
  if (!expires || !signature || !(Number(expires) > Date.now())) return false;
  return safeEqual(signature, sign(expires));
}

async function setCookie(value: string, maxAge: number) {
  (await cookies()).set(COOKIE, value, {
    httpOnly: true,
    secure: true,
    sameSite: "strict",
    path: "/admin",
    maxAge,
  });
}

export async function startSession() {
  const expires = String(Date.now() + SESSION_SECONDS * 1000);
  await setCookie(`${expires}.${sign(expires)}`, SESSION_SECONDS);
}

export async function endSession() {
  await setCookie("", 0);
}
