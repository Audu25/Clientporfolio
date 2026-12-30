"use client";
import { useEffect } from "react";
export default function HeaderScroll() {
  useEffect(() => {
    const header = document.getElementById("site-header");
    const onScroll = () => header?.classList.toggle("is-scrolled", window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  return null;
}
