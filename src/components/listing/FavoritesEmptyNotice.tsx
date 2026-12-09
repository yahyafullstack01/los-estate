"use client";

import { useEffect, useState } from "react";
import { Link } from "@/i18n/navigation";
import { getFavorites, subscribeFavorites } from "@/lib/favorites";

export function FavoritesEmptyNotice({
  message,
  browseLabel,
}: {
  message: string;
  browseLabel: string;
}) {
  const [count, setCount] = useState<number | null>(null);

  useEffect(() => {
    const update = () => setCount(getFavorites().length);
    update();
    return subscribeFavorites(update);
  }, []);

  if (count === null || count > 0) return null;

  return (
    <div className="py-16 text-center text-muted">
      <p>{message}</p>
      <Link
        href="/listings"
        className="mt-4 inline-block text-sm font-medium text-brand-gold hover:underline"
      >
        {browseLabel} →
      </Link>
    </div>
  );
}
