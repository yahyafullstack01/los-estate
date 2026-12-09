const STORAGE_KEY = "los-estate:favorites";
const EVENT_NAME = "los-estate:favorites-changed";

function readAll(): string[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((v) => typeof v === "string") : [];
  } catch {
    return [];
  }
}

function writeAll(slugs: string[]): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(slugs));
    window.dispatchEvent(new Event(EVENT_NAME));
  } catch {
    // localStorage unavailable (private mode, blocked, etc.) — fail silently.
  }
}

export function getFavorites(): string[] {
  return readAll();
}

export function isFavorite(slug: string): boolean {
  return readAll().includes(slug);
}

export function toggleFavorite(slug: string): boolean {
  const current = readAll();
  const exists = current.includes(slug);
  const next = exists ? current.filter((s) => s !== slug) : [...current, slug];
  writeAll(next);
  return !exists;
}

/** Subscribe to favorites changes (including from other components in the same tab). */
export function subscribeFavorites(callback: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  window.addEventListener(EVENT_NAME, callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener(EVENT_NAME, callback);
    window.removeEventListener("storage", callback);
  };
}
