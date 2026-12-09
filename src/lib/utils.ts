import { type Listing } from "@/data/listings";

export function formatPrice(listing: Listing, locale: string): string {
  const formatAmount = (amount: number) =>
    new Intl.NumberFormat(locale, {
      style: "currency",
      currency: listing.currency,
      maximumFractionDigits: 0,
    }).format(amount);

  if (listing.priceMax != null && listing.priceMax > listing.price) {
    return `${formatAmount(listing.price)} – ${formatAmount(listing.priceMax)}`;
  }

  return formatAmount(listing.price);
}

export function cn(...classes: (string | false | undefined | null)[]): string {
  return classes.filter(Boolean).join(" ");
}

/** Simple string hash (djb2) — deterministic, no external deps. */
function hashString(value: string): number {
  let hash = 5381;
  for (let i = 0; i < value.length; i++) {
    hash = (hash * 33) ^ value.charCodeAt(i);
  }
  return hash >>> 0;
}

/** ISO-ish week identifier, stable for a given calendar week (changes every Monday). */
function currentWeekSeed(): string {
  const now = new Date();
  const start = new Date(now.getFullYear(), 0, 1);
  const days = Math.floor((now.getTime() - start.getTime()) / 86400000);
  const week = Math.ceil((days + start.getDay() + 1) / 7);
  return `${now.getFullYear()}-w${week}`;
}

/**
 * Deterministically picks `count` items, rotating to a different subset each
 * calendar week — no real analytics behind it, just an even, repeatable
 * rotation so the same items don't sit in "this week's picks" forever.
 */
export function pickForThisWeek<T extends { id: string }>(
  items: T[],
  count: number
): T[] {
  const seed = currentWeekSeed();
  return [...items]
    .sort((a, b) => hashString(`${seed}:${a.id}`) - hashString(`${seed}:${b.id}`))
    .slice(0, count);
}

/** Extract apartment layout (1+1, Duplex 2+1, …) from a listing title for card display. */
export function splitListingTitle(title: string): {
  name: string;
  layout: string | null;
} {
  const match = title.match(
    /((?:Duplex|Дуплекс|Dubleks|Dúplex)\s+)?\d\+\d/i
  );
  if (!match || match.index == null) {
    return { name: title, layout: null };
  }

  const layout = match[0].replace(/\s+/g, " ").trim();
  const name = `${title.slice(0, match.index)}${title.slice(match.index + match[0].length)}`
    .replace(
      /\s*[—–-]?\s*(Rent|Аренда|Оренда|Kiralık|Miete|Location|Alquiler|Wynajem|للإيجار)\s*$/iu,
      ""
    )
    .replace(/\s*[—–-]\s*/g, " — ")
    .replace(/\s{2,}/g, " ")
    .replace(/\s*—\s*$/u, "")
    .replace(/^\s*—\s*/u, "")
    .replace(/\s*—\s*—\s*/g, " — ")
    .trim();

  return { name: name || title, layout };
}

/** Build SEO-friendly alt text from listing title + image filename. */
export function listingImageAlt(
  title: string,
  src: string,
  index?: number,
  total?: number
): string {
  const base = src.split("/").pop()?.replace(/\.[^.]+$/, "") ?? "";
  const label = base
    .replace(/^\d+-/, "")
    .replace(/[-_]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  if (label) return `${title} — ${label}`;
  if (index != null && total != null) {
    return `${title} — photo ${index} of ${total}`;
  }
  return title;
}
