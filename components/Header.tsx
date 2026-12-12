import Link from "next/link";
import ThemeToggle from "./ThemeToggle";
import { site } from "@/lib/site";

const links = [
  { label: "Work", href: "/#work" },
  { label: "Experience", href: "/#experience" },
  { label: "How I work", href: "/#how-i-work" },
  { label: "Contact", href: "#contact" },
];

export default function Header() {
  return (
    <header className="sticky top-0 z-40 border-b border-line bg-bg/95 backdrop-blur">
      <div className="wrap flex flex-wrap items-center justify-between gap-x-4 py-2">
        <Link href="/" className="font-display text-xl uppercase">
          {site.name}
        </Link>
        <nav
          aria-label="Main"
          className="order-last flex w-full justify-between text-sm font-medium sm:order-none sm:ml-auto sm:w-auto sm:gap-6"
        >
          {links.map((link) => (
            <Link key={link.label} href={link.href} className="py-2 hover:text-accent">
              {link.label}
            </Link>
          ))}
        </nav>
        <ThemeToggle />
      </div>
    </header>
  );
}
