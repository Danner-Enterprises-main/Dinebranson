import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import Image from "next/image";
import Link from "next/link";
import "./globals.css";

const inter = localFont({ src: "../fonts/inter-latin-wght-normal.woff2", weight: "100 900", variable: "--font-inter", display: "swap" });
const archivo = localFont({ src: "../fonts/archivo-latin-wght-normal.woff2", weight: "100 900", variable: "--font-archivo", display: "swap" });

const site = process.env.NEXT_PUBLIC_SITE_URL ?? "https://www.dinebranson.com";

export const metadata: Metadata = {
  metadataBase: new URL(site),
  title: { default: "Branson Restaurants and Free Coupons | DineBranson", template: "%s | DineBranson" },
  description:
    "Every restaurant in Branson, Missouri and the lakes area, with menus, hours and free Branson coupons for dining, shows and attractions.",
  alternates: { canonical: "/" },
};

export const viewport: Viewport = { themeColor: "#a90329", width: "device-width", initialScale: 1 };

const PHONE = "(888) 995-8717";
const TEL = "tel:8889958717";

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${archivo.variable}`}>
      <body className="min-h-screen flex flex-col">
        <header className="bg-brand text-white">
          <div className="mx-auto max-w-6xl px-4 py-2.5 flex items-center justify-between gap-3">
            <Link href="/" aria-label="DineBranson home" className="shrink-0">
              <Image src="/logo-white.png" alt="Dine Branson" width={122} height={44} priority className="w-[100px] sm:w-[122px] h-auto" />
            </Link>
            <nav aria-label="Main" className="flex items-center gap-1 sm:gap-5 text-[15px] font-medium">
              <Link href="/restaurants" className="hidden sm:block py-3 hover:underline">Restaurants</Link>
              <Link href="/for-restaurants" className="hidden md:block py-3 hover:underline">For restaurants</Link>
              <a href={TEL} className="hidden md:block py-3 hover:underline">{PHONE}</a>
              <Link href="/restaurants" className="sm:hidden px-2 py-3 text-sm">Restaurants</Link>
              <Link href="/coupons" className="rounded-full bg-white text-brand font-semibold px-3.5 sm:px-4 py-3 text-sm sm:text-[15px] whitespace-nowrap hover:bg-sand">
                Free coupons
              </Link>
            </nav>
          </div>
        </header>
        <main className="flex-1">{children}</main>
        <footer className="bg-char text-[#e6e1dc] text-sm">
          <div className="mx-auto max-w-6xl px-4 py-8 flex flex-col gap-4">
            <p className="max-w-3xl">
              DineBranson is a guide to restaurants, cafes, fast food and coffeehouses in Taney and Stone Counties,
              covering Branson, Branson West, Forsyth, Hollister, Indian Point, Kimberling City, Reeds Spring,
              Ridgedale, Shell Knob, Taneyville and Walnut Shade.
            </p>
            <nav aria-label="Footer" className="flex flex-wrap gap-x-5 gap-y-1">
              <Link href="/restaurants" className="py-2 underline">Restaurants</Link>
              <Link href="/coupons" className="py-2 underline">Free coupons</Link>
              <Link href="/for-restaurants" className="py-2 underline">For restaurants</Link>
              <Link href="/terms" className="py-2 underline">Terms</Link>
              <Link href="/privacy" className="py-2 underline">Privacy</Link>
              <a href={TEL} className="py-2 underline">{PHONE}</a>
            </nav>
            <p>© DineBranson.com, a Save on Branson site.</p>
          </div>
        </footer>
      </body>
    </html>
  );
}
