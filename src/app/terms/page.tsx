import type { Metadata } from "next";

export const metadata: Metadata = { title: "Terms of Service", alternates: { canonical: "/terms" } };

// PLACEHOLDER: replace with the approved legal text before this site takes traffic.
export default function Page() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-8 flex flex-col gap-4">
      <h1 className="font-display font-extrabold text-3xl">Terms of Service</h1>
      <p className="rounded-xl bg-sand p-4">
        The Terms of Service for DineBranson.com, operated by Branson Internet Ventures, LLC dba Save on Branson, is being
        restored to this page. For a copy now, call (888) 995-8717.
      </p>
    </div>
  );
}
