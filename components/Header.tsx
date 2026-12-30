import Link from "next/link";
import ThemeToggle from "./ThemeToggle";
import HeaderScroll from "./HeaderScroll";
import CommandTrigger from "./CommandTrigger";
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
    <header id="site-header" className="sticky top-3 z-40 mx-auto w-[min(72rem,calc(100%-1.5rem))] rounded-2xl border border-line bg-bg/90 backdrop-blur">
      <HeaderScroll />
      <div className="header-inner flex flex-wrap items-center justify-between gap-x-4 px-4 py-3 sm:px-6">
        <Link href="/" className="flex min-h-11 items-center font-display text-lg font-semibold tracking-[-0.02em]">
          {site.name}
        </Link>
        <nav
          aria-label="Main"
          className="order-last flex w-full flex-wrap justify-between gap-x-3 text-sm font-medium sm:order-none sm:ml-auto sm:w-auto sm:gap-6"
        >
          {links.map((link) => (
            <Link key={link.label} href={link.href} className="flex min-h-11 items-center hover:text-accent">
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
          <CommandTrigger />
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
