"use server";

import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { endSession, hasAdmin, isAdmin, isPassword, startSession } from "@/lib/admin-auth";
import { clientIp } from "@/lib/request";
import { approveReview, clearLoginLimit, overLoginLimit, rejectReview, removeReview } from "@/lib/reviews";

export async function login(_: string, form: FormData): Promise<string> {
  if (!hasAdmin) return "Admin access is not set up.";
  const password = form.get("password");
  const ip = clientIp(await headers());
  try {
    if (await overLoginLimit(ip)) return "Too many attempts. Try again in 15 minutes.";
    if (typeof password !== "string" || !isPassword(password)) return "That password is not right.";
    await clearLoginLimit(ip);
  } catch (error) {
    console.error("Login failed", error);
    return "Storage is unavailable. Try again shortly.";
  }
  await startSession();
  redirect("/admin/reviews");
}

export async function logout() {
  await endSession();
  redirect("/admin/reviews");
}

// Server actions can be called directly, so each one checks the session itself.
async function moderate(form: FormData, change: (id: string) => Promise<void>) {
  if (!(await isAdmin())) redirect("/admin/reviews");
  const id = form.get("id");
  if (typeof id !== "string") return;
  await change(id);
  revalidatePath("/");
  revalidatePath("/admin/reviews");
}

export async function approve(form: FormData) {
  await moderate(form, approveReview);
}

export async function reject(form: FormData) {
  await moderate(form, rejectReview);
}

export async function remove(form: FormData) {
  await moderate(form, removeReview);
}
