"use client";

import { MessageCircle } from "lucide-react";
import dynamic from "next/dynamic";
import { useRef, useState } from "react";

// Downloaded on the first click, not with the page.
const ChatPanel = dynamic(() => import("./ChatPanel"), {
  ssr: false,
  loading: () => (
    <p role="status" className="fixed bottom-20 right-4 z-50 rounded-full border border-line bg-panel px-4 py-2 text-sm">
      Opening chat…
    </p>
  ),
});

export default function ChatLauncher() {
  const [open, setOpen] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const button = useRef<HTMLButtonElement>(null);

  return (
    <>
      <button
        ref={button}
        type="button"
        onClick={() => {
          setLoaded(true);
          setOpen((value) => !value);
        }}
        aria-expanded={open}
        className="btn btn-primary fixed bottom-4 right-4 z-50 shadow-lg"
      >
        <MessageCircle size={18} aria-hidden="true" />
        Ask about Ufedo
      </button>
      {/* Stays mounted once loaded, so closing keeps the conversation. */}
      {loaded && (
        <ChatPanel
          open={open}
          onClose={() => {
            setOpen(false);
            button.current?.focus();
          }}
        />
      )}
    </>
  );
}
