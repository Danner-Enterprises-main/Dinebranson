"use client";
import { useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { CUISINES, TOWNS, type Restaurant } from "../data/seed";
import { RestaurantCard } from "./ui";
import { housePhoto } from "../data/photos";
import { matches } from "../lib/search";

export default function Directory({ restaurants }: { restaurants: Restaurant[] }) {
  const params = useSearchParams();
  const [q, setQ] = useState(params.get("q") ?? "");
  const [cuisine, setCuisine] = useState("");
  const [town, setTown] = useState("");

  const results = useMemo(() => {
    const needle = q.trim();
    return restaurants.filter((r) => {
      if (cuisine && !r.cuisines.includes(cuisine)) return false;
      if (town && r.town !== town) return false;
      if (!needle) return true;
      const hay = [r.name, ...r.cuisines.map((c) => CUISINES[c] ?? c), TOWNS[r.town] ?? r.town].join(" ");
      return matches(hay, needle);
    });
  }, [restaurants, q, cuisine, town]);

  const field = "h-12 rounded-[10px] border-2 border-[#b8b8b8] bg-white px-3 text-base min-w-0";

  return (
    <div className="flex flex-col gap-4">
      <div className="grid gap-2 sm:grid-cols-[2fr_1fr_1fr]">
        <div className="flex flex-col gap-1">
          <label htmlFor="dq" className="text-sm font-semibold">Search</label>
          <input id="dq" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Name or food" className={field} />
        </div>
        <div className="flex flex-col gap-1">
          <label htmlFor="dc" className="text-sm font-semibold">Food</label>
          <select id="dc" value={cuisine} onChange={(e) => setCuisine(e.target.value)} className={field}>
            <option value="">All food</option>
            {Object.entries(CUISINES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
        </div>
        <div className="flex flex-col gap-1">
          <label htmlFor="dt" className="text-sm font-semibold">Town</label>
          <select id="dt" value={town} onChange={(e) => setTown(e.target.value)} className={field}>
            <option value="">All towns</option>
            {Object.entries(TOWNS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
        </div>
      </div>
      <p className="text-sm text-muted" aria-live="polite">
        {results.length} {results.length === 1 ? "restaurant" : "restaurants"}
      </p>
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {results.map((r) => <RestaurantCard key={r.slug} r={r} house={housePhoto(r.slug)} />)}
      </div>
      {results.length === 0 ? <p>No restaurants match. Try a different word or clear the filters.</p> : null}
    </div>
  );
}
