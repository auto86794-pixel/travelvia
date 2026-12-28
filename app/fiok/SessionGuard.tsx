"use client";
import { useEffect } from "react";
export default function SessionGuard() {
  useEffect(() => {
    const handle = (event: PageTransitionEvent) => {
      if (event.persisted) location.reload();
    };
    window.addEventListener("pageshow", handle);
    return () => window.removeEventListener("pageshow", handle);
  }, []);
  return null;
}
