"use client";
import { useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { openCouponAssistant } from "./CouponAssistant";
import { CouponChat, Scissors } from "./ui";

const HIDE = /^\/(coupons|portal|admin|claim|auth)(\/|$)/;

// Phones only: a coupon bar that stays at the bottom of every page.
export default function StickyCoupon() {
  const pathname = usePathname();
  const hidden = HIDE.test(pathname);
  useEffect(() => {
    document.body.classList.toggle("has-sticky", !hidden);
    return () => document.body.classList.remove("has-sticky");
  }, [hidden]);
  if (hidden) return null;
  return (
    <div className="sm:hidden fixed z-50 inset-x-0 bottom-0 bg-white border-t border-line shadow-[0_-6px_20px_rgb(0_0_0/0.14)] px-3 pt-2.5 pb-[max(0.625rem,env(safe-area-inset-bottom))] flex gap-2">
      <Link href="/coupons" data-track="coupon_cta_click" data-track-item="sticky-bar" className="ticket shine flex-1 min-h-13 flex items-center justify-center gap-2 font-display font-extrabold text-[17px]">
        <Scissors size={20} /> Get Coupons
      </Link>
      <button type="button" aria-label="Open the coupon helper chat" onClick={() => openCouponAssistant("sticky-bar")} className="size-13 shrink-0 rounded-[14px] bg-brand text-white flex items-center justify-center [--cc-cut:var(--color-brand)]">
        <CouponChat size={30} />
      </button>
    </div>
  );
}
