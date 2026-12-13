import Link from "next/link";
import type { Review } from "../lib/data";
import { Stars } from "./ui";

const month = (iso: string) => {
  const [y, m] = iso.slice(0, 7).split("-").map(Number);
  return `${["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"][m - 1]} ${y}`;
};

export default function ReviewList({ reviews, names }: { reviews: Review[]; names?: Record<string, { name: string; slug: string }> }) {
  return (
    <ul className="flex flex-col gap-3">
      {reviews.map((v) => {
        const r = names?.[v.restaurantId];
        return (
          <li key={v.id} className="rounded-xl border border-line p-4 flex flex-col gap-2">
            {r ? <Link href={`/restaurants/${r.slug}`} className="font-display font-semibold text-lg text-brand underline">{r.name}</Link> : null}
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <Stars value={v.rating} size={18} />
              {v.title ? <span className="font-semibold">{v.title}</span> : null}
            </div>
            <p className="whitespace-pre-line leading-relaxed">{v.body}</p>
            <p className="text-sm text-muted">
              {v.authorName}{v.visited ? `, visited ${month(v.visited)}` : ""} · reviewed {month(v.createdAt)}
            </p>
            {v.ownerReply ? (
              <div className="rounded-lg bg-sand p-3 text-[15px]">
                <p className="font-semibold text-sm">Reply from the restaurant</p>
                <p className="whitespace-pre-line">{v.ownerReply}</p>
              </div>
            ) : null}
          </li>
        );
      })}
    </ul>
  );
}
