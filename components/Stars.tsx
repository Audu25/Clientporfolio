import { Star } from "lucide-react";

export default function Stars({ rating }: { rating: number }) {
  return (
    <div role="img" aria-label={`${Number(rating.toFixed(1))} out of 5 stars`} className="flex gap-1">
      {[1, 2, 3, 4, 5].map((star) => (
        <Star
          key={star}
          size={18}
          aria-hidden="true"
          className={star <= Math.round(rating) ? "fill-accent text-accent" : "text-muted"}
        />
      ))}
    </div>
  );
}
