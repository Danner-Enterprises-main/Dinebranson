/* eslint-disable @next/next/no-img-element -- these crops are pre-generated at exact widths in /public/photos, so next/image would re-optimise files that are already the right size. */
import { PHOTOS, RATIO_DIMS, type PhotoSlug, type Ratio } from "../data/photos";

/**
 * An editorial photo at a fixed crop. The average tone sits behind the image so
 * a slow connection shows the right colour instead of a white hole.
 */
export function Photo({
  slug,
  ratio = "card",
  sizes = "100vw",
  className = "",
  priority = false,
  alt,
}: {
  slug: PhotoSlug;
  ratio?: Ratio;
  sizes?: string;
  className?: string;
  priority?: boolean;
  alt?: string;
}) {
  const photo = PHOTOS[slug];
  const dims = RATIO_DIMS[ratio];
  const [w, h] = dims[dims.length - 1];
  return (
    <img
      src={`/photos/${slug}-${ratio}-${w}.webp`}
      srcSet={dims.map(([dw]) => `/photos/${slug}-${ratio}-${dw}.webp ${dw}w`).join(", ")}
      sizes={sizes}
      width={w}
      height={h}
      alt={alt ?? photo.alt}
      loading={priority ? "eager" : "lazy"}
      fetchPriority={priority ? "high" : "auto"}
      decoding="async"
      style={{ backgroundColor: photo.color }}
      className={className}
    />
  );
}

/**
 * A photo that fills its parent and darkens toward the bottom so white type
 * stays readable over any part of the image.
 */
export function PhotoCover({
  slug,
  ratio = "card",
  sizes,
  priority,
  scrim = "bottom",
  alt,
}: {
  slug: PhotoSlug;
  ratio?: Ratio;
  sizes?: string;
  priority?: boolean;
  scrim?: "bottom" | "full" | "none";
  alt?: string;
}) {
  return (
    <>
      <Photo slug={slug} ratio={ratio} sizes={sizes} priority={priority} alt={alt} className="absolute inset-0 size-full object-cover" />
      {scrim === "none" ? null : (
        <span
          aria-hidden="true"
          className={`absolute inset-0 ${
            scrim === "full"
              ? "bg-[linear-gradient(to_top,rgb(14_12_11/0.94),rgb(14_12_11/0.74)_52%,rgb(14_12_11/0.56))]"
              : "bg-[linear-gradient(to_top,rgb(14_12_11/0.90),rgb(14_12_11/0.40)_48%,rgb(14_12_11/0.08)_82%)]"
          }`}
        />
      )}
    </>
  );
}
