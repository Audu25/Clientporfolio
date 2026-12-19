import ReviewForm from "@/components/ReviewForm";
import Stars from "@/components/Stars";
import { getPublicReviews, hasStorage } from "@/lib/reviews";

export default async function Reviews() {
  const reviews = await getPublicReviews();
  const average = reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length;

  return (
    <section id="reviews" className="border-t border-line">
      <div className="wrap py-20">
        <div className="flex flex-wrap items-end justify-between gap-5">
          <div>
            <h2 className="h2">Client reviews</h2>
            {reviews.length > 0 && (
              <div className="mt-5 flex flex-wrap items-center gap-3">
                <Stars rating={average} />
                <p>
                  <span className="font-semibold">{average.toFixed(1)} out of 5</span>
                  <span className="text-muted">
                    {" "}
                    · {reviews.length} {reviews.length === 1 ? "review" : "reviews"}
                  </span>
                </p>
              </div>
            )}
          </div>
          {hasStorage && <ReviewForm />}
        </div>

        {reviews.length === 0 ? (
          <p className="mt-8 text-muted">
            {hasStorage ? "Worked with me? Be the first to leave a review." : "No reviews to show yet."}
          </p>
        ) : (
          <ul className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {reviews.map((review) => (
              <li key={review.id} className="flex flex-col rounded-[17px] border border-line bg-panel p-6">
                <Stars rating={review.rating} />
                <p className="mt-4 whitespace-pre-wrap break-words">{review.text}</p>
                <div className="mt-auto pt-5 text-sm break-words">
                  <p className="font-semibold">{review.name}</p>
                  <p className="text-muted">{[review.role, review.company].filter(Boolean).join(", ")}</p>
                  <p className="text-muted">
                    <time dateTime={review.createdAt.slice(0, 7)}>
                      {new Date(review.createdAt).toLocaleDateString("en-GB", {
                        month: "long",
                        year: "numeric",
                        timeZone: "UTC",
                      })}
                    </time>
                  </p>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
