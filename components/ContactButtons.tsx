import { hasBooking, site } from "@/lib/site";

export default function ContactButtons() {
  return (
    <>
      {hasBooking && (
        <a href={site.calendly} className="btn" target="_blank" rel="noopener noreferrer">
          Book a call
        </a>
      )}
      <a href={`mailto:${site.email}`} className="btn">
        Email me
      </a>
      <a href={site.linkedin} className="btn" target="_blank" rel="noopener noreferrer">
        LinkedIn
      </a>
      <a href={site.cv} className="btn" download="Ufedo-Audu-CV.pdf">
        Download CV
      </a>
    </>
  );
}
