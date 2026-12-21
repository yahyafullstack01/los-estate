import { getTranslations, setRequestLocale } from "next-intl/server";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Bed, Bath, MapPin, Maximize } from "lucide-react";
import {
  getListingBySlug,
  getListingSlugs,
} from "@/data/listings";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { WhatsAppLink } from "@/components/contact/WhatsAppLink";
import { ContactForm } from "@/components/sections/ContactForm";
import { PropertyGallery } from "@/components/listing/PropertyGallery";
import { PropertyMap } from "@/components/listing/PropertyMap";
import { AdvisorCard } from "@/components/listing/AdvisorCard";
import { StickyInquiryBar } from "@/components/listing/StickyInquiryBar";
import { PropertyJsonLd } from "@/components/listing/PropertyJsonLd";
import { Breadcrumbs } from "@/components/seo/Breadcrumbs";
import { formatPrice, splitListingTitle } from "@/lib/utils";
import { getListingLocation, getPropertyTranslations, getListingInquiryContext } from "@/lib/property-i18n";
import { absoluteUrl, getPageAlternates } from "@/lib/seo";
import { locales, type Locale } from "@/i18n/routing";

/** Appends the listing's location to its title for search relevance, unless already present. */
function withLocationKeyword(title: string, location: string): string {
  const city = location.split(/[,،]/)[0]?.trim();
  if (!city) return title;
  const haystack = title.toLowerCase();
  if (haystack.includes(city.toLowerCase())) return title;
  return `${title} — ${location}`;
}

type Props = { params: Promise<{ locale: string; slug: string }> };

export function generateStaticParams() {
  const slugs = getListingSlugs();
  return locales.flatMap((locale) =>
    slugs.map((slug) => ({ locale, slug }))
  );
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = await params;
  const listing = getListingBySlug(slug);
  if (!listing) return {};

  const t = await getTranslations({
    locale,
    namespace: `properties.${slug}`,
  });

  const location = await getListingLocation(slug, listing);
  const title = withLocationKeyword(t("title"), location);

  const description = t("description");
  const shortDescription =
    description.length > 160
      ? `${description.slice(0, 157).trim()}...`
      : description;

  return {
    title,
    description: shortDescription,
    keywords: [
      t("title"),
      location,
      listing.type,
      listing.transaction === "rent" ? "rent" : "for sale",
    ],
    openGraph: {
      title,
      description: shortDescription,
      images: listing.images[0]
        ? [absoluteUrl(listing.images[0])]
        : [absoluteUrl("/og-default.png")],
      type: "website",
    },
    alternates: getPageAlternates(locale as Locale, `/listings/${slug}`),
  };
}

export default async function PropertyDetailPage({ params }: Props) {
  const { locale, slug } = await params;
  setRequestLocale(locale as Locale);

  const listing = getListingBySlug(slug);
  if (!listing) notFound();

  const t = await getTranslations();
  const property = await getPropertyTranslations(slug);
  const title = property.title;
  const { name, layout } = splitListingTitle(title);
  const description = property.description;
  const location = await getListingLocation(slug, listing);
  const price = formatPrice(listing, locale);
  const priceLabel =
    property.priceLabel ??
    (listing.transaction === "rent"
      ? `${price}${t("listings.perMonth")}`
      : price);

  const roomSpecs = property.roomSpecs;
  const roomSpecsTitle =
    property.roomSpecsTitle ?? t("listings.roomSpecs");
  const socialAmenities =
    property.socialAmenities.length > 0
      ? property.socialAmenities
      : property.features ?? listing.features;
  const socialAmenitiesTitle =
    property.socialAmenitiesTitle ??
    (roomSpecs.length > 0
      ? t("listings.socialAmenities")
      : t("listings.features"));
  const propertyNote = property.note;
  const listingInquiry = await getListingInquiryContext(slug, listing);
  const listingUrl = absoluteUrl(`/${locale}/listings/${slug}`);
  const whatsappPrefill = t("listings.whatsappPrefill", {
    title,
    url: listingUrl,
  });

  const seoSummary = [
    t(`types.${listing.type}`),
    t(`transactions.${listing.transaction}`),
    location,
    t("listings.beds", { count: listing.beds }),
    t("listings.area", { sqm: listing.areaSqm }),
    priceLabel,
  ].join(" · ");

  return (
    <>
      <PropertyJsonLd listing={listing} />
      <StickyInquiryBar
        priceLabel={priceLabel}
        whatsappLabel={t("listings.whatsapp")}
        whatsappPrefill={whatsappPrefill}
        inquireLabel={t("listings.inquire")}
      />
      <div className="mx-auto max-w-7xl px-4 py-8 pb-20 sm:px-6 sm:pb-8 lg:px-8">
        <Breadcrumbs
          items={[
            { label: t("nav.home"), href: "/" },
            { label: t("nav.listings"), href: "/listings" },
            { label: title },
          ]}
        />

        <p className="mt-3 text-sm text-muted">{seoSummary}</p>

        <div className="mt-6 grid gap-8 lg:grid-cols-2 lg:gap-12">
          <div className="flex flex-col">
            <PropertyGallery
              listing={listing}
              title={title}
              placeholder={t("listings.photosPlaceholder")}
            />

            <section className="mt-8 flex flex-1 flex-col">
              <h2 className="text-lg font-semibold">{t("listings.location")}</h2>
              <PropertyMap query={`${title}, ${location}`} title={title} />
            </section>
          </div>

          <div>
            <div className="flex flex-wrap gap-2">
              <Badge variant={listing.transaction}>
                {t(`transactions.${listing.transaction}`)}
              </Badge>
              <Badge variant={listing.type}>{t(`types.${listing.type}`)}</Badge>
            </div>
            <h1 className="mt-4 font-serif text-3xl sm:text-4xl">{name}</h1>
            {layout ? (
              <p className="mt-2 font-sans text-3xl font-bold tracking-wide text-foreground sm:text-4xl">
                {layout}
              </p>
            ) : null}
            <p className="mt-2 flex items-center gap-1.5 text-muted">
              <MapPin className="h-4 w-4 text-brand-gold" />
              {location}
            </p>
            <p className="mt-6 text-3xl font-semibold text-brand-gold">
              {priceLabel}
            </p>

            <ul className="mt-6 flex flex-wrap gap-6 border-y border-border py-6 text-sm">
              {listing.units != null && (
                <li className="flex items-center gap-2 font-medium text-brand-gold">
                  {t("listings.units", { count: listing.units })}
                </li>
              )}
              <li className="flex items-center gap-2">
                <Bed className="h-5 w-5 text-brand-gold" />
                {t("listings.beds", { count: listing.beds })}
              </li>
              <li className="flex items-center gap-2">
                <Bath className="h-5 w-5 text-brand-gold" />
                {t("listings.baths", { count: listing.baths })}
              </li>
              <li className="flex items-center gap-2">
                <Maximize className="h-5 w-5 text-brand-gold" />
                {t("listings.area", { sqm: listing.areaSqm })}
              </li>
            </ul>

            <section className="mt-8">
              <h2 className="text-lg font-semibold">{t("listings.description")}</h2>
              <p className="mt-3 text-muted leading-relaxed whitespace-pre-line">
                {description}
              </p>
              {propertyNote && (
                <p className="mt-4 rounded-lg border border-brand-gold/30 bg-brand-gold/5 px-4 py-3 text-sm">
                  <span className="font-semibold text-brand-gold">
                    {t("listings.propertyNote")}:{" "}
                  </span>
                  {propertyNote}
                </p>
              )}
            </section>

            {roomSpecs.length > 0 && (
              <section className="mt-8">
                <h2 className="text-lg font-semibold">{roomSpecsTitle}</h2>
                <ul className="mt-3 space-y-2">
                  {roomSpecs.map((spec) => (
                    <li
                      key={spec}
                      className="flex gap-2 text-sm text-muted before:content-['•'] before:text-brand-gold"
                    >
                      {spec}
                    </li>
                  ))}
                </ul>
              </section>
            )}

            <section className="mt-8">
              <h2 className="text-lg font-semibold">{socialAmenitiesTitle}</h2>
              <ul className="mt-3 flex flex-wrap gap-2">
                {socialAmenities.map((feature) => (
                  <li
                    key={feature}
                    className="rounded-full bg-surface-muted px-3 py-1 text-sm"
                  >
                    {feature}
                  </li>
                ))}
              </ul>
            </section>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              <WhatsAppLink
                label={t("listings.whatsapp")}
                prefill={whatsappPrefill}
                size="lg"
                className="w-full sm:w-auto"
              />
              <Button href="#inquire" size="lg" variant="secondary" className="w-full sm:w-auto">
                {t("listings.inquire")}
              </Button>
            </div>

            <AdvisorCard />
          </div>
        </div>

        <section
          id="inquire"
          className="mt-16 scroll-mt-24 border-t border-border pt-12 sm:pt-16"
        >
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="font-serif text-2xl sm:text-3xl">
              {t("listings.inquire")}
            </h2>
            <p className="mt-3 text-muted">{t("contact.subtitle")}</p>
            <div className="mt-6 flex justify-center">
              <WhatsAppLink
                label={t("listings.whatsapp")}
                prefill={whatsappPrefill}
                size="lg"
              />
            </div>
          </div>
          <div className="mx-auto mt-8 max-w-2xl rounded-xl border border-border bg-surface p-6 sm:p-8">
            <ContactForm listing={listingInquiry} />
          </div>
        </section>
      </div>
    </>
  );
}
