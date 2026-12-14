"use client";
import { useEffect } from "react";
import { usePathname } from "next/navigation";

// CallTrackingMetrics swaps (888) 995-8717 for a tracking number when its script loads (through Tag Manager).
// This site changes pages without a full reload, so ask CTM to swap again after each page change.
type Ctm = { main?: { runNow?: () => void } };

export default function CallTracking() {
  const pathname = usePathname();
  useEffect(() => {
    const t = setTimeout(() => {
      try { (window as unknown as { __ctm?: Ctm }).__ctm?.main?.runNow?.(); } catch { /* CTM not loaded */ }
    }, 300);
    return () => clearTimeout(t);
  }, [pathname]);
  return null;
}
