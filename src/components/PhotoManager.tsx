"use client";
import { useRef, useState } from "react";
import { refreshListing } from "../app/portal/actions";
import { supabaseBrowser } from "../lib/supabase/client";

type Photo = { id: string; path: string; caption: string | null };
const MAX = 24;

/** Shrinks a phone photo to at most 1600px on its long side and re-saves it as a JPEG. */
async function shrink(file: File): Promise<Blob> {
  const img = await createImageBitmap(file);
  const scale = Math.min(1, 1600 / Math.max(img.width, img.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(img.width * scale);
  canvas.height = Math.round(img.height * scale);
  canvas.getContext("2d")!.drawImage(img, 0, 0, canvas.width, canvas.height);
  return new Promise((resolve, reject) => canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("encode"))), "image/jpeg", 0.85));
}

export default function PhotoManager({ restaurantId, slug, baseUrl, initial }: { restaurantId: string; slug: string; baseUrl: string; initial: Photo[] }) {
  const [photos, setPhotos] = useState(initial);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const input = useRef<HTMLInputElement>(null);

  async function add(files: FileList | null) {
    const supabase = supabaseBrowser();
    if (!files?.length || !supabase) return;
    setBusy(true);
    setError("");
    let next = photos;
    for (const file of Array.from(files).slice(0, MAX - photos.length)) {
      try {
        const blob = await shrink(file);
        const path = `${restaurantId}/${crypto.randomUUID()}.jpg`;
        const up = await supabase.storage.from("restaurant-photos").upload(path, blob, { contentType: "image/jpeg", cacheControl: "31536000" });
        if (up.error) throw up.error;
        const row = await supabase.from("restaurant_photos").insert({ restaurant_id: restaurantId, path, sort: next.length }).select("id,path,caption").single();
        if (row.error) throw row.error;
        next = [...next, row.data as Photo];
        setPhotos(next);
      } catch {
        setError(`"${file.name}" did not upload. Use a JPG or PNG photo.`);
      }
    }
    if (input.current) input.current.value = "";
    await refreshListing(slug);
    setBusy(false);
  }

  async function remove(p: Photo) {
    const supabase = supabaseBrowser();
    if (!supabase) return;
    setBusy(true);
    const del = await supabase.from("restaurant_photos").delete().eq("id", p.id);
    if (del.error) setError("That photo could not be removed. Please try again.");
    else {
      await supabase.storage.from("restaurant-photos").remove([p.path]);
      setPhotos((list) => list.filter((x) => x.id !== p.id));
      await refreshListing(slug);
    }
    setBusy(false);
  }

  async function caption(p: Photo, value: string) {
    const supabase = supabaseBrowser();
    if (!supabase || value === (p.caption ?? "")) return;
    await supabase.from("restaurant_photos").update({ caption: value.trim().slice(0, 120) || null }).eq("id", p.id);
    await refreshListing(slug);
  }

  return (
    <div className="flex flex-col gap-3">
      {photos.length ? (
        <ul className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {photos.map((p) => (
            <li key={p.id} className="flex flex-col gap-1.5">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={`${baseUrl}/${p.path}`} alt={p.caption ?? ""} className="aspect-[4/3] w-full rounded-lg object-cover bg-sand" />
              <input defaultValue={p.caption ?? ""} onBlur={(e) => caption(p, e.target.value)} maxLength={120} aria-label="Caption" placeholder="Caption (optional)"
                className="rounded-lg border border-[#b8b8b8] px-2 py-1.5 text-sm" />
              <button type="button" disabled={busy} onClick={() => remove(p)} className="self-start py-1.5 text-sm font-semibold text-[#8a1c1c] underline disabled:opacity-60">Remove</button>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-muted">No photos yet. Food, the dining room and the front of the building work best.</p>
      )}
      {error ? <p role="alert" className="font-semibold text-[#8a1c1c]">{error}</p> : null}
      {photos.length < MAX ? (
        <label className={`self-start min-h-12 px-5 flex items-center rounded-[10px] border-2 border-brand text-brand font-semibold cursor-pointer hover:bg-sand ${busy ? "opacity-60 pointer-events-none" : ""}`}>
          {busy ? "Working…" : "Add photos"}
          <input ref={input} type="file" accept="image/jpeg,image/png,image/webp" multiple className="sr-only" disabled={busy} onChange={(e) => add(e.target.files)} />
        </label>
      ) : <p className="text-sm text-muted">You have reached the limit of {MAX} photos.</p>}
    </div>
  );
}
