import type { Metadata } from "next";
import ReviewForm from "@/components/ReviewForm";
import { hasStorage } from "@/lib/reviews";
import { site } from "@/lib/site";

// A private link to send to clients. It is not in the sitemap or the nav.
export const metadata: Metadata = {
  title: "Leave a review",
  description: `Share your experience of working with ${site.name}.`,
  robots: { index: false, follow: false },
};

export default function NewReview() {
  return (
    <section className="wrap max-w-3xl! py-12 sm:py-16">
      <h1 className="h2">Leave a review</h1>
      <p className="mt-5 text-muted">
        Thank you for taking a minute to review working with {site.name}. Reviews are checked by
        Ufedo before they appear on the site, and your email address is never shown.
      </p>
      <div className="mt-8">
        {hasStorage ? (
          <ReviewForm autoOpen />
        ) : (
          <p>
            Reviews are unavailable right now. Please email{" "}
            <a href={`mailto:${site.email}`} className="link">
              {site.email}
            </a>
            .
          </p>
        )}
      </div>
    </section>
  );
}
