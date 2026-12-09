"use client";

import { useEffect, useState, type MouseEvent } from "react";
import { Heart } from "lucide-react";
import { useTranslations } from "next-intl";
import { cn } from "@/lib/utils";
import { isFavorite, toggleFavorite, subscribeFavorites } from "@/lib/favorites";

export function FavoriteButton({ slug }: { slug: string }) {
  const t = useTranslations("favorites");
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    setSaved(isFavorite(slug));
    return subscribeFavorites(() => setSaved(isFavorite(slug)));
  }, [slug]);

  function handleClick(event: MouseEvent) {
    event.preventDefault();
    event.stopPropagation();
    setSaved(toggleFavorite(slug));
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-pressed={saved}
      aria-label={saved ? t("removeFromFavorites") : t("addToFavorites")}
      className="pointer-events-auto flex h-9 w-9 items-center justify-center rounded-full bg-black/35 text-white backdrop-blur-sm transition-colors hover:bg-brand-gold hover:text-brand-teal"
    >
      <Heart
        className={cn("h-5 w-5 transition-colors", saved && "fill-current")}
        aria-hidden
      />
    </button>
  );
}
