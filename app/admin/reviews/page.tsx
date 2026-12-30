import type { Metadata } from "next";
import Stars from "@/components/Stars";
import { hasAdmin, isAdmin } from "@/lib/admin-auth";
import { getAllReviews, hasStorage, type Review } from "@/lib/reviews";
import { approve, logout, reject, remove } from "./actions";
import LoginForm from "./LoginForm";

export const metadata: Metadata = {
  title: "Review approvals",
  robots: { index: false, follow: false },
};

type Action = { label: string; run: (form: FormData) => Promise<void>; primary?: boolean };

function List({ reviews, actions }: { reviews: Review[]; actions: Action[] }) {
  if (reviews.length === 0) return <p className="mt-4 text-muted">None.</p>;
  return (
    <ul className="mt-6 space-y-4">
      {reviews.map((review) => (
        <li key={review.id} className="rounded-[17px] border border-line bg-panel p-6">
          <Stars rating={review.rating} />
          <p className="mt-3 whitespace-pre-wrap break-words">{review.text}</p>
          <p className="mt-3 font-semibold break-words">
            {[review.name, review.role, review.company].filter(Boolean).join(", ")}
          </p>
          <p className="text-sm text-muted break-words">
            <a href={`mailto:${review.email}`} className="link">
              {review.email}
            </a>{" "}
            · {new Date(review.createdAt).toLocaleDateString("en-GB", { dateStyle: "medium" })}
          </p>
          <div className="mt-4 flex flex-wrap gap-3">
            {actions.map((action) => (
              <form key={action.label} action={action.run}>
                <input type="hidden" name="id" value={review.id} />
                <button type="submit" className={`btn ${action.primary ? "btn-primary" : ""}`}>
                  {action.label}
                  <span className="sr-only"> review from {review.name}</span>
                </button>
              </form>
            ))}
          </div>
        </li>
      ))}
    </ul>
  );
}

async function Dashboard() {
  const { pending, approved } = await getAllReviews();
  return (
    <>
      <form action={logout} className="mt-6">
        <button type="submit" className="btn">
          Log out
        </button>
      </form>
      <h2 className="mt-10 font-display text-2xl font-semibold tracking-[-0.02em]">Pending ({pending.length})</h2>
      <List
        reviews={pending}
        actions={[
          { label: "Approve", run: approve, primary: true },
          { label: "Reject", run: reject },
        ]}
      />
      <h2 className="mt-12 font-display text-2xl font-semibold tracking-[-0.02em]">Approved ({approved.length})</h2>
      <List reviews={approved} actions={[{ label: "Remove", run: remove }]} />
    </>
  );
}

export default async function AdminReviews() {
  const ready = hasAdmin && hasStorage;
  return (
    <section className="wrap max-w-3xl! py-16">
      <h1 className="h2">Review approvals</h1>
      {!ready ? (
        <p className="mt-6 text-muted">Not set up yet. See “Client reviews” in the README.</p>
      ) : (await isAdmin()) ? (
        <Dashboard />
      ) : (
        <LoginForm />
      )}
    </section>
  );
}
