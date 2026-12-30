import Link from "next/link";
import ThemeToggle from "./ThemeToggle";
import { getPublicReviews, MIN_REVIEWS_TO_SHOW } from "@/lib/reviews";
import { hasBooking, site } from "@/lib/site";

const allLinks = [
  { label: "Work", href: "/#work" },
  { label: "Reviews", href: "/#reviews" },
  { label: "Experience", href: "/#experience" },
  { label: "How I work", href: "/#how-i-work" },
  { label: "Field notes", href: "/notes" },
  { label: "Contact", href: "#contact" },
];

export default async function Header() {
  const showReviews = (await getPublicReviews()).length >= MIN_REVIEWS_TO_SHOW;
  const links = allLinks.filter((link) => showReviews || link.label !== "Reviews");
  return (
    <header className="sticky top-0 z-40 border-b border-line bg-bg/95 backdrop-blur">
      <div className="wrap flex flex-wrap items-center justify-between gap-x-4 py-2">
        <Link href="/" className="font-display text-xl uppercase">
          {site.name}
        </Link>
        <nav
          aria-label="Main"
          className="order-last flex w-full flex-wrap justify-between gap-x-3 text-sm font-medium sm:order-none sm:ml-auto sm:w-auto sm:gap-6"
        >
          {links.map((link) => (
            <Link key={link.label} href={link.href} className="py-2 hover:text-accent">
              {link.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-1">
          {hasBooking && (
            <a href={site.calendly} className="btn btn-primary px-4!" target="_blank" rel="noopener noreferrer">
              Book a call
            </a>
          )}
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
