import type { Metadata } from "next";
import { Suspense } from "react";
import MessageForm from "../../components/MessageForm";
import { getRestaurant } from "../../lib/data";

export const metadata: Metadata = {
  title: "Contact DineBranson",
  description: "Send DineBranson a question, report wrong restaurant information, or get help claiming your restaurant's page.",
  alternates: { canonical: "/contact" },
};

async function Form({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const sp = await searchParams;
  const r = sp.about && /^[a-z0-9-]+$/.test(sp.about) ? await getRestaurant(sp.about) : null;
  const kind = sp.kind === "owner" ? "owner" : r ? "listing_problem" : "contact";
  return <MessageForm kind={kind} slug={r?.slug} about={r?.name} />;
}

export default function ContactPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  return (
    <div className="mx-auto max-w-2xl px-4 py-6 flex flex-col gap-5">
      <h1 className="font-display font-extrabold text-3xl sm:text-4xl">Contact DineBranson</h1>
      <p className="text-muted">
        Questions, corrections and restaurant owner help. We reply by email. For coupons by phone, call{" "}
        <a href="tel:8889958717" data-track="phone_click" data-track-item="contact" className="text-brand underline font-semibold">(888) 995-8717</a>.
      </p>
      <Suspense fallback={<p>Loading…</p>}>
        <Form searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
