// Server only. Optional alert when a review arrives; does nothing without RESEND_API_KEY.
import type { Review } from "@/lib/reviews";
import { site } from "@/lib/site";

export async function emailNewReview(review: Review) {
  const key = process.env.RESEND_API_KEY;
  if (!key) return;
  const who = [review.name, review.role, review.company].filter(Boolean).join(", ");
  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        // Resend's shared sender only delivers to the address that owns the account.
        from: process.env.REVIEWS_EMAIL_FROM || "Portfolio reviews <onboarding@resend.dev>",
        to: site.email,
        reply_to: review.email,
        subject: "New review waiting for approval",
        text: `${who}\n${review.email}\n${review.rating} out of 5\n\n${review.text}\n\nApprove or reject: ${site.url}/admin/reviews`,
      }),
      signal: AbortSignal.timeout(8000),
    });
    if (!response.ok) console.error("Review email failed", response.status);
  } catch (error) {
    console.error("Review email failed", error);
  }
}
