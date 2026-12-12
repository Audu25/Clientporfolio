"use client";

import { useEffect, useRef, useState } from "react";
import { site } from "@/lib/site";

declare global {
  interface Window {
    Calendly?: { initInlineWidget(options: { url: string; parentElement: HTMLElement }): void };
  }
}

const SCRIPT = "https://assets.calendly.com/assets/external/widget.js";

// The script is only requested once this component nears the screen.
export default function CalendlyEmbed() {
  const box = useRef<HTMLDivElement>(null);
  const [wanted, setWanted] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (wanted || !box.current) return;
    if (!("IntersectionObserver" in window)) return;
    const observer = new IntersectionObserver(
      ([entry]) => entry.isIntersecting && setWanted(true),
      { rootMargin: "200px" },
    );
    observer.observe(box.current);
    return () => observer.disconnect();
  }, [wanted]);

  useEffect(() => {
    const parent = box.current;
    if (!wanted || !parent) return;

    // Calendly posts a message once the calendar has rendered. Silence means it failed.
    const timer = window.setTimeout(() => setFailed(true), 12_000);
    const onMessage = (event: MessageEvent) => {
      if (event.origin === "https://calendly.com" && String(event.data?.event).startsWith("calendly.")) {
        window.clearTimeout(timer);
      }
    };
    window.addEventListener("message", onMessage);

    const init = () => {
      parent.replaceChildren();
      window.Calendly?.initInlineWidget({ url: site.calendly, parentElement: parent });
    };
    let script: HTMLScriptElement | null = null;
    const onError = () => {
      script?.remove();
      setFailed(true);
    };
    if (window.Calendly) {
      init();
    } else {
      script = document.querySelector<HTMLScriptElement>(`script[src="${SCRIPT}"]`);
      if (!script) {
        script = document.createElement("script");
        script.src = SCRIPT;
        script.async = true;
        document.body.appendChild(script);
      }
      script.addEventListener("load", init);
      script.addEventListener("error", onError);
    }

    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("message", onMessage);
      script?.removeEventListener("load", init);
      script?.removeEventListener("error", onError);
    };
  }, [wanted]);

  return (
    <div className="mt-10">
      {failed ? (
        <p>
          The calendar didn&apos;t load.{" "}
          <a href={site.calendly} className="link" target="_blank" rel="noopener noreferrer">
            Book a call on Calendly
          </a>
        </p>
      ) : (
        <>
          <div ref={box} className="-mx-5 flex h-[700px] min-w-[320px] items-center justify-center sm:mx-0">
            <button type="button" onClick={() => setWanted(true)} className="btn">
              {wanted ? "Loading calendar…" : "Show available times"}
            </button>
          </div>
          <p className="mt-3 text-sm text-muted">
            Calendar not showing?{" "}
            <a href={site.calendly} className="link" target="_blank" rel="noopener noreferrer">
              Open the booking page
            </a>
          </p>
        </>
      )}
    </div>
  );
}
