import { getTranslations, setRequestLocale } from "next-intl/server";
import { listings } from "@/data/listings";
import { PropertyCard } from "@/components/listing/PropertyCard";
import { FavoriteItem } from "@/components/listing/FavoriteItem";
import { FavoritesEmptyNotice } from "@/components/listing/FavoritesEmptyNotice";
import type { Locale } from "@/i18n/routing";

type Props = { params: Promise<{ locale: string }> };

export default async function FavoritesPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale as Locale);

  const t = await getTranslations("favorites");

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="max-w-2xl">
        <h1 className="font-serif text-4xl">{t("pageTitle")}</h1>
        <p className="mt-3 text-muted">{t("pageSubtitle")}</p>
      </div>

      <div className="mt-10">
        <FavoritesEmptyNotice
          message={t("empty")}
          browseLabel={t("browseListings")}
        />
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {listings.map((listing) => (
            <FavoriteItem key={listing.id} slug={listing.slug}>
              <PropertyCard listing={listing} />
            </FavoriteItem>
          ))}
        </div>
      </div>
    </div>
  );
}
