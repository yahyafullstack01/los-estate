import { getTranslations, setRequestLocale } from "next-intl/server";
import type { Metadata } from "next";
import { MapPin } from "lucide-react";
import { Link } from "@/i18n/navigation";
import {
  getListingCountryCityParams,
  getListingsByCountryCity,
  CITY_DISPLAY_NAMES,
  COUNTRY_DISPLAY_NAMES,
} from "@/data/listings";
import { Breadcrumbs } from "@/components/seo/Breadcrumbs";
import { getPageAlternates } from "@/lib/seo";
import { routing, type Locale } from "@/i18n/routing";

type Props = { params: Promise<{ locale: string }> };

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "metadata" });

  return {
    title: t("locationsTitle"),
    description: t("locationsDescription"),
    alternates: getPageAlternates(locale as Locale, "/locations"),
  };
}

export default async function LocationsIndexPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale as Locale);

  const t = await getTranslations("listings");
  const tNav = await getTranslations("nav");
  const tMeta = await getTranslations("metadata");

  const combos = getListingCountryCityParams();
  const cities = combos
    .map(({ country, city }) => ({
      country,
      city,
      countryName: COUNTRY_DISPLAY_NAMES[country] ?? country,
      cityName: CITY_DISPLAY_NAMES[city] ?? city,
      count: getListingsByCountryCity(country, city).length,
    }))
    .sort((a, b) => b.count - a.count);

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <Breadcrumbs
        items={[
          { label: tNav("home"), href: "/" },
          { label: tNav("locations") },
        ]}
      />

      <div className="mt-6 max-w-2xl">
        <h1 className="font-serif text-4xl">{tMeta("locationsTitle")}</h1>
        <p className="mt-3 text-muted">{tMeta("locationsDescription")}</p>
      </div>

      <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {cities.map(({ country, city, countryName, cityName, count }) => (
          <Link
            key={`${country}/${city}`}
            href={`/locations/${country}/${city}`}
            className="group flex flex-col gap-2 rounded-2xl border border-border/80 bg-surface p-6 shadow-sm transition-shadow hover:shadow-md"
          >
            <span className="flex items-center gap-2 text-brand-gold">
              <MapPin className="h-5 w-5" aria-hidden />
              <span className="font-serif text-xl text-foreground transition-colors group-hover:text-brand-gold">
                {cityName}
              </span>
            </span>
            <p className="text-sm text-muted">{countryName}</p>
            <p className="mt-1 text-sm font-medium text-brand-gold">
              {t("cityPropertyCount", { count })}
            </p>
          </Link>
        ))}
      </div>
    </div>
  );
}
