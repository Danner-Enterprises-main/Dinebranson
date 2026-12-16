"use client";
import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { navCuisines, TOWNS } from "../data/seed";
import { Scissors } from "./ui";

const PHONE = "(888) 995-8717";
const TEL = "tel:8889958717";

// Resolved through the registry, so a slug with no label can never render as
// an anchor with no accessible name again.
const FOOD = navCuisines(["american", "breakfast", "barbecue", "steak", "seafood", "mexican", "pizza-italian", "burgers", "buffet", "coffee", "ice-cream-sweets", "fine-dining"]);
const TOWN = ["branson", "hollister", "branson-west", "kimberling-city", "indian-point", "ridgedale", "forsyth", "reeds-spring"];
const MORE: [string, string, string][] = [
  ["/best", "Staff Top Picks", "Where our team eats"],
  ["/show-deals", "Show ticket deals", "Buy 1, get 1 50% off"],
  ["/dinner-shows", "Dinner shows", "Dinner and a show in one ticket"],
  ["/reviews", "Restaurant reviews", "Read and write diner reviews"],
  ["/guides", "Dining guides", "Breakfast, barbecue, lake views and more"],
];

function CouponTicket({ onNavigate }: { onNavigate: () => void }) {
  return (
    <Link href="/coupons" onClick={onNavigate} data-track="coupon_cta_click" data-track-item="mega-menu" className="ticket shine flex flex-col gap-2 px-6 py-6 h-full justify-center">
      <span className="flex items-center gap-2 font-semibold"><Scissors size={20} /> Free for visitors</span>
      <span className="font-display font-extrabold text-2xl leading-tight">Coupons and special offers from Branson businesses</span>
      <span className="text-[15px]">We search coupon guides and member discounts like AAA, AARP and military, and apply what you qualify for.</span>
      <span className="self-start mt-1 flex items-center min-h-11 px-5 rounded-full bg-coupon-ink text-white font-semibold">Claim Your Coupons</span>
    </Link>
  );
}

export default function SiteHeader() {
  const [open, setOpen] = useState(false);
  const [mobile, setMobile] = useState(false);
  const wrap = useRef<HTMLDivElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") { setOpen(false); setMobile(false); } };
    const onDown = (e: MouseEvent) => { if (wrap.current && !wrap.current.contains(e.target as Node)) setOpen(false); };
    document.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onDown);
    return () => { document.removeEventListener("keydown", onKey); document.removeEventListener("mousedown", onDown); };
  }, []);

  // The floating coupon helper is fixed to the viewport and sits over the nav
  // panel's chips while it is open. It watches for this attribute.
  useEffect(() => {
    const body = document.body;
    if (mobile) body.setAttribute("data-nav-open", "");
    else body.removeAttribute("data-nav-open");
    return () => body.removeAttribute("data-nav-open");
  }, [mobile]);

  const enter = () => { if (closeTimer.current) clearTimeout(closeTimer.current); setOpen(true); };
  const leave = () => { closeTimer.current = setTimeout(() => setOpen(false), 180); };
  const close = () => {
    setOpen(false);
    setMobile((wasOpen) => {
      if (wasOpen) toggle.current?.focus();
      return false;
    });
  };
  const link = "py-3 hover:underline underline-offset-4";
  const col = "font-display font-semibold text-[13px] tracking-wide text-muted mb-2";
  // min-h-11 keeps every target at 44px and keeps rows even when a long label
  // wraps; "Breakfast and brunch" was making its row 57px against Barbecue's 35px.
  const item = "flex min-h-11 items-center py-1.5 text-[15px] text-ink hover:text-brand hover:underline";

  return (
    <header ref={wrap} className="bg-brand text-white sticky top-0 z-40 shadow-[0_2px_0_rgb(0_0_0/0.12)]">
      <div className="mx-auto max-w-6xl px-4 h-16 flex items-center justify-between gap-3">
        <Link href="/" aria-label="DineBranson home" onClick={close} className="shrink-0">
          <Image src="/logo-white.png" alt="Dine Branson" width={122} height={44} priority className="w-[100px] sm:w-[122px] h-auto" />
        </Link>

        <nav aria-label="Main" className="hidden lg:flex items-center gap-6 text-[15px] font-medium">
          <div onMouseEnter={enter} onMouseLeave={leave}>
            <button type="button" aria-expanded={open} aria-controls="mega" onClick={() => setOpen((v) => !v)} className={`${link} flex items-center gap-1`}>
              Restaurants
              <svg aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" className={`transition-transform ${open ? "rotate-180" : ""}`}><path d="M6 9l6 6 6-6" /></svg>
            </button>
          </div>
          <Link href="/best" className={link}>Top picks</Link>
          <Link href="/show-deals" className={link}>Show deals</Link>
          <Link href="/dinner-shows" className={link}>Dinner shows</Link>
          <Link href="/reviews" className={link}>Reviews</Link>
          <Link href="/for-restaurants" className={`${link} hidden xl:block`}>For restaurants</Link>
          <a href={TEL} data-track="phone_click" data-track-item="header" className={`${link} hidden 2xl:block`}>{PHONE}</a>
        </nav>

        <div className="flex items-center gap-2">
          <Link href="/coupons" data-track="coupon_cta_click" data-track-item="header" className="ticket shine flex items-center gap-2 px-5 min-h-11 font-display font-extrabold text-[15px] whitespace-nowrap">
            <Scissors size={18} /> Get Coupons
          </Link>
          <button ref={toggle} type="button" aria-label="Menu" aria-expanded={mobile} aria-controls="mobile-nav" onClick={() => setMobile((v) => !v)} className="lg:hidden size-11 flex items-center justify-center rounded-[10px] hover:bg-brand-dark">
            <svg aria-hidden="true" width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
              {mobile ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
            </svg>
          </button>
        </div>
      </div>

      {open ? (
        <div id="mega" onMouseEnter={enter} onMouseLeave={leave} className="menu-in hidden lg:block absolute inset-x-0 top-full bg-white text-ink border-b-4 border-coupon shadow-[0_18px_40px_rgb(0_0_0/0.18)]">
          <div className="mx-auto max-w-6xl px-4 py-7 grid grid-cols-[1.5fr_0.75fr_1fr_1.25fr] gap-8">
            <div>
              <p className={col}>By food</p>
              <div className="grid grid-cols-1 xl:grid-cols-2 gap-x-6 items-start">
                {FOOD.map(([s, label]) => <Link key={s} href={`/cuisine/${s}`} onClick={close} className={item}>{label}</Link>)}
              </div>
              <Link href="/restaurants" onClick={close} className="inline-block mt-3 font-semibold text-brand underline">All restaurants</Link>
            </div>
            <div>
              <p className={col}>By town</p>
              {TOWN.map((s) => <Link key={s} href={`/towns/${s}`} onClick={close} className={item}>{TOWNS[s]}</Link>)}
            </div>
            <div>
              <p className={col}>Best of Branson</p>
              {MORE.map(([href, label, sub]) => (
                <Link key={href} href={href} onClick={close} className="block py-2 group">
                  <span className="block font-semibold group-hover:text-brand group-hover:underline">{label}</span>
                  <span className="block text-sm text-muted">{sub}</span>
                </Link>
              ))}
            </div>
            <CouponTicket onNavigate={close} />
          </div>
        </div>
      ) : null}

      {mobile ? (
        <div id="mobile-nav" className="menu-in lg:hidden absolute inset-x-0 top-full bg-white text-ink max-h-[calc(100dvh-4rem)] overflow-y-auto shadow-[0_18px_40px_rgb(0_0_0/0.18)]">
          <div className="px-4 py-4 flex flex-col gap-4">
            <CouponTicket onNavigate={close} />
            <nav aria-label="Menu" className="flex flex-col text-[17px] font-medium">
              {[["/restaurants", "All restaurants"], ["/best", "Staff Top Picks"], ["/show-deals", "Show ticket deals"], ["/dinner-shows", "Dinner shows"], ["/reviews", "Reviews"], ["/guides", "Dining guides"], ["/for-restaurants", "For restaurants"]].map(([href, label]) => (
                <Link key={href} href={href} onClick={close} className="py-3 border-b border-line">{label}</Link>
              ))}
              <a href={TEL} data-track="phone_click" data-track-item="mobile-menu" className="py-3">{PHONE}</a>
            </nav>
            <div>
              <p className={col}>By food</p>
              <div className="flex flex-wrap gap-2">
                {FOOD.map(([s, label]) => <Link key={s} href={`/cuisine/${s}`} onClick={close} className="min-h-11 px-3.5 flex items-center rounded-full bg-sand">{label}</Link>)}
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </header>
  );
}
