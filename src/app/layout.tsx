import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { Suspense } from "react";
import Link from "next/link";
import Script from "next/script";
import Tracker from "../components/Tracker";
import SiteHeader from "../components/SiteHeader";
import CallTracking from "../components/CallTracking";
import StickyCoupon from "../components/StickyCoupon";
import CouponAssistant from "../components/CouponAssistant";
import "./globals.css";
import { ld, og, organizationLd, websiteLd } from "../lib/seo";

const inter = localFont({ src: "../fonts/inter-latin-wght-normal.woff2", weight: "100 900", variable: "--font-inter", display: "swap" });
const archivo = localFont({ src: "../fonts/archivo-latin-wght-normal.woff2", weight: "100 900", variable: "--font-archivo", display: "swap" });

const site = process.env.NEXT_PUBLIC_SITE_URL ?? "https://www.dinebranson.com";

export const metadata: Metadata = {
  metadataBase: new URL(site),
  title: { default: "Branson Restaurants, Reviews and Free Dining Coupons | DineBranson", template: "%s | DineBranson" },
  description:
    "Every restaurant in Branson, Missouri and the lakes area, with diner reviews, hours, photos and free Branson coupons for dining, shows and attractions.",
  alternates: { canonical: "/" },
  applicationName: "DineBranson",
  keywords: [
    "Branson restaurants", "Branson dining", "Branson dining coupons", "free Branson coupons",
    "Branson dining deals", "Branson restaurant coupons", "where to eat in Branson",
    "Branson MO restaurants", "Table Rock Lake restaurants",
  ],
  robots: { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1, "max-video-preview": -1 } },
  ...og(
    "Branson Restaurants, Reviews and Free Dining Coupons",
    "Every restaurant in Branson, Missouri and the lakes area, with diner reviews, hours, photos and free Branson dining coupons.",
    "/",
  ),
};

export const viewport: Viewport = { themeColor: "#a90329", width: "device-width", initialScale: 1 };

const GTM_ID = process.env.NEXT_PUBLIC_GTM_ID ?? "GTM-ML4WVP";
const PHONE = "(888) 995-8717";
const TEL = "tel:8889958717";

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${archivo.variable}`}>
      <body className="min-h-screen flex flex-col">
        {/* Publisher and site identity, referenced by @id from every other graph on the site. */}
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ld(organizationLd()) }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ld(websiteLd()) }} />
        <Script id="gtm" strategy="afterInteractive">
          {`(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','${GTM_ID}');`}
        </Script>
        <noscript>
          <iframe src={`https://www.googletagmanager.com/ns.html?id=${GTM_ID}`} height="0" width="0" style={{ display: "none", visibility: "hidden" }} />
        </noscript>
        <Tracker />
        <SiteHeader />
        <main id="top" className="flex-1">{children}</main>
        <footer className="bg-char text-[#e6e1dc] text-sm">
          <div className="mx-auto max-w-6xl px-4 py-8 flex flex-col gap-4">
            <p className="max-w-3xl">
              DineBranson is a guide to restaurants, cafes, fast food and coffeehouses in Taney and Stone Counties,
              covering Branson, Branson West, Forsyth, Hollister, Indian Point, Kimberling City, Reeds Spring,
              Ridgedale, Shell Knob, Taneyville and Walnut Shade.
            </p>
            <nav aria-label="Footer" className="flex flex-wrap gap-x-5 gap-y-1">
              <Link href="/restaurants" className="py-2 underline">Restaurants</Link>
              <Link href="/coupons" className="py-2 underline">Get Coupons</Link>
              <Link href="/best" className="py-2 underline">Staff Top Picks</Link>
              <Link href="/show-deals" className="py-2 underline">Show ticket deals</Link>
            <Link href="/dinner-shows" className="py-2 underline">Dinner shows</Link>
              <Link href="/reviews" className="py-2 underline">Restaurant reviews</Link>
              <Link href="/guides" className="py-2 underline">Dining guides</Link>
              <Link href="/for-restaurants" className="py-2 underline">For restaurants</Link>
              <Link href="/contact" className="py-2 underline">Contact</Link>
              <Link href="/terms" className="py-2 underline">Terms</Link>
              <Link href="/privacy" className="py-2 underline">Privacy</Link>
              <a href={TEL} data-track="phone_click" data-track-item="footer" className="py-2 underline">{PHONE}</a>
            </nav>
            <p>© DineBranson.com is owned and operated by Branson Internet Ventures, LLC, Branson, Missouri. Some listing data from Overture Maps Foundation.</p>
          </div>
        </footer>
        <Suspense fallback={null}>
          <CallTracking />
          <StickyCoupon />
          <CouponAssistant />
        </Suspense>
      </body>
    </html>
  );
}
