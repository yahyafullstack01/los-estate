import { getTranslations, setRequestLocale } from "next-intl/server";
import type { Metadata } from "next";
import { Suspense } from "react";
import {
  listings,
  sortListingsNewestFirst,
  sortListingsOldestFirst,
  sortListingsByPrice,
} from "@/data/listings";
import type { PropertyType } from "@/data/listings";
import { ListingFilters } from "@/components/listing/ListingFilters";
import { PropertyGrid } from "@/components/listing/PropertyGrid";
import { getPageAlternates } from "@/lib/seo";
import type { Locale } from "@/i18n/routing";

type Props = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{
    type?: string;
    beds?: string;
    rentPrice?: string;
    sort?: string;
  }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "metadata" });

  return {
    title: t("rentTitle"),
    description: t("rentDescription"),
    alternates: getPageAlternates(locale as Locale, "/rent"),
  };
}

export default async function RentPage({ params, searchParams }: Props) {
  const { locale } = await params;
  const { type, beds, rentPrice, sort } = await searchParams;
  setRequestLocale(locale as Locale);

  const t = await getTranslations("listings");
  const tMeta = await getTranslations({ locale, namespace: "metadata" });

  const matched = listings.filter((l) => {
    if (l.transaction !== "rent") return false;
    if (type && l.type !== (type as PropertyType)) return false;
    if (beds) {
      const minBeds = Number(beds);
      if (beds === "3") {
        if (l.beds < 3) return false;
      } else if (l.beds !== minBeds) {
        return false;
      }
    }
    if (rentPrice === "under1000" && l.price >= 1000) return false;
    if (rentPrice === "1000-2000" && (l.price < 1000 || l.price > 2000)) {
      return false;
    }
    if (rentPrice === "over2000" && l.price <= 2000) return false;
    return true;
  });

  const filtered =
    sort === "price-asc"
      ? sortListingsByPrice(matched, "asc")
      : sort === "price-desc"
        ? sortListingsByPrice(matched, "desc")
        : sort === "oldest"
          ? sortListingsOldestFirst(matched)
          : sortListingsNewestFirst(matched);

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="max-w-2xl">
        <h1 className="font-serif text-4xl">{tMeta("rentTitle")}</h1>
        <p className="mt-3 text-muted">{tMeta("rentDescription")}</p>
      </div>

      <div className="mt-10 space-y-8">
        <Suspense fallback={<div className="h-24 animate-pulse rounded-xl bg-surface-muted" />}>
          <ListingFilters mode="rent" />
        </Suspense>

        {filtered.length === 0 ? (
          <p className="py-16 text-center text-muted">{t("noResults")}</p>
        ) : (
          <PropertyGrid listings={filtered} />
        )}
      </div>
    </div>
  );
}
