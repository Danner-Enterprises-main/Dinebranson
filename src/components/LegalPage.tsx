export type LegalSection = { heading: string; body: (string | string[])[] };

export const COMPANY = "Branson Internet Ventures, LLC, doing business as Save on Branson";
export const EFFECTIVE = "December 13, 2026";

export default function LegalPage({ title, intro, sections }: { title: string; intro: string; sections: LegalSection[] }) {
  return (
    <div className="mx-auto max-w-3xl px-4 py-8 flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <h1 className="font-display font-extrabold text-3xl sm:text-4xl">{title}</h1>
        <p className="text-sm text-muted">Effective {EFFECTIVE}</p>
        <p className="leading-relaxed">{intro}</p>
      </div>
      {sections.map((s, i) => (
        <section key={s.heading} className="flex flex-col gap-2">
          <h2 className="font-display font-semibold text-xl">
            {i + 1}. {s.heading}
          </h2>
          {s.body.map((b, j) =>
            Array.isArray(b) ? (
              <ul key={j} className="list-disc pl-6 flex flex-col gap-1 leading-relaxed">
                {b.map((li) => <li key={li}>{li}</li>)}
              </ul>
            ) : (
              <p key={j} className="leading-relaxed">{b}</p>
            ),
          )}
        </section>
      ))}
    </div>
  );
}
