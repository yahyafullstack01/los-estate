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
    salePrice?: string;
    citizenship?: string;
    sort?: string;
  }>;
};

/** EUR equivalent of the $400,000 Turkish citizenship-by-investment threshold. */
const CITIZENSHIP_MIN_PRICE = 375000;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "metadata" });

  return {
    title: t("buyTitle"),
    description: t("buyDescription"),
    alternates: getPageAlternates(locale as Locale, "/buy"),
  };
}

export default async function BuyPage({ params, searchParams }: Props) {
  const { locale } = await params;
  const { type, salePrice, citizenship, sort } = await searchParams;
  setRequestLocale(locale as Locale);

  const t = await getTranslations("listings");
  const tMeta = await getTranslations({ locale, namespace: "metadata" });

  const matched = listings.filter((l) => {
    if (l.transaction !== "sale") return false;
    if (type && l.type !== (type as PropertyType)) return false;
    // Price 0 means "price on request" — never hide it behind a price filter.
    if (l.price > 0) {
      if (salePrice === "under300k" && l.price >= 300000) return false;
      if (salePrice === "300-800k" && (l.price < 300000 || l.price > 800000)) {
        return false;
      }
      if (salePrice === "over800k" && l.price <= 800000) return false;
      if (citizenship === "1" && l.price < CITIZENSHIP_MIN_PRICE) return false;
    } else if (citizenship === "1") {
      return false;
    }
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
        <h1 className="font-serif text-4xl">{tMeta("buyTitle")}</h1>
        <p className="mt-3 text-muted">{tMeta("buyDescription")}</p>
      </div>

      <div className="mt-10 space-y-8">
        <Suspense fallback={<div className="h-24 animate-pulse rounded-xl bg-surface-muted" />}>
          <ListingFilters mode="sale" />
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
