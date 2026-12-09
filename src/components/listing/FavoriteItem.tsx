"use client";

import { useEffect, useState, type ReactNode } from "react";
import { isFavorite, subscribeFavorites } from "@/lib/favorites";

/** Shows its child only if `slug` is in the visitor's saved favorites (localStorage). */
export function FavoriteItem({
  slug,
  children,
}: {
  slug: string;
  children: ReactNode;
}) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    setVisible(isFavorite(slug));
    return subscribeFavorites(() => setVisible(isFavorite(slug)));
  }, [slug]);

  if (!visible) return null;
  return <>{children}</>;
}
