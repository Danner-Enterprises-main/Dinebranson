"use client";
import { useState } from "react";
import { track } from "../lib/track";

/** Opens the phone's share sheet, or copies the page link where there is none. */
export default function ShareButton({ title, text, item }: { title: string; text: string; item: string }) {
  const [copied, setCopied] = useState(false);
  async function share() {
    const url = window.location.origin + window.location.pathname;
    track("listing_share", { item });
    try {
      if (navigator.share) await navigator.share({ title, text, url });
      else {
        await navigator.clipboard.writeText(url);
        setCopied(true);
      }
    } catch {
      // Visitor closed the share sheet.
    }
  }
  return (
    <button type="button" onClick={share} className="min-h-12 px-5 rounded-[10px] border-2 border-brand text-brand font-semibold bg-white hover:bg-sand">
      {copied ? "Link copied" : "Send this page to the owner"}
    </button>
  );
}
