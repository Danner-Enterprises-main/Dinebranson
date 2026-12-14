"use client";
import { useEffect } from "react";
import { track } from "../lib/track";
import { captureTouch } from "../lib/attribution";

/** Sends a data layer event for any click on an element marked data-track="event_name". */
export default function Tracker() {
  useEffect(() => {
    captureTouch();
    function onClick(e: MouseEvent) {
      const el = (e.target as HTMLElement | null)?.closest<HTMLElement>("[data-track]");
      if (!el) return;
      track(el.dataset.track!, { item: el.dataset.trackItem ?? undefined, page_path: window.location.pathname });
    }
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);
  return null;
}
