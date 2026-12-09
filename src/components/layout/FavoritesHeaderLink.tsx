"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { Heart } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { getFavorites, subscribeFavorites } from "@/lib/favorites";

export function FavoritesHeaderLink() {
  const t = useTranslations("favorites");
  const [count, setCount] = useState(0);

  useEffect(() => {
    const update = () => setCount(getFavorites().length);
    update();
    return subscribeFavorites(update);
  }, []);

  return (
    <Link
      href="/favorites"
      aria-label={t("navLabel")}
      className="relative flex h-9 w-9 items-center justify-center rounded-lg text-muted transition-colors hover:text-foreground"
    >
      <Heart className={count > 0 ? "h-5 w-5 fill-current text-brand-gold" : "h-5 w-5"} aria-hidden />
      {count > 0 && (
        <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-brand-gold px-1 text-[10px] font-semibold text-brand-teal">
          {count}
        </span>
      )}
    </Link>
  );
}
