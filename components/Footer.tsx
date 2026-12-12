import CalendlyEmbed from "./CalendlyEmbed";
import ContactButtons from "./ContactButtons";
import { hasBooking, site } from "@/lib/site";

export default function Footer() {
  return (
    <footer id="contact" className="border-t border-line bg-panel">
      <div className="wrap pb-24 pt-20">
        <h2 className="h2 max-w-2xl text-balance">
          Have a messy problem? <span className="text-accent">Let&apos;s talk.</span>
        </h2>
        <p className="mt-5 max-w-xl text-muted">
          I&apos;m open to forward deployed and applied AI engineering roles, based in London.
          Email is the quickest way to reach me: {site.email}
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <ContactButtons />
          <a href={site.github} className="btn" target="_blank" rel="noopener noreferrer">
            GitHub
          </a>
        </div>
        {hasBooking && <CalendlyEmbed />}
        <p className="mt-14 text-sm text-muted">
          © {new Date().getFullYear()} {site.name}
        </p>
      </div>
    </footer>
  );
}
