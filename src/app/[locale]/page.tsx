import { getTranslations, setRequestLocale } from "next-intl/server";
import type { Metadata } from "next";
import { Hero } from "@/components/sections/Hero";
import { CategoryStrip } from "@/components/sections/CategoryStrip";
import {
  AboutIntro,
  AboutSpecialization,
  AboutWhyChoose,
  AboutClosing,
} from "@/components/sections/AboutUs";
import { FeaturedListings } from "@/components/sections/FeaturedListings";
import { PropertyManagementTeaser } from "@/components/sections/PropertyManagementTeaser";
import { GuidesTeaser } from "@/components/sections/GuidesTeaser";
import { Stats } from "@/components/sections/Stats";
import { HomeFaq } from "@/components/sections/HomeFaq";
import { CTA } from "@/components/sections/CTA";
import { getPageAlternates } from "@/lib/seo";
import type { Locale } from "@/i18n/routing";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "metadata" });

  return {
    title: t("homeTitle"),
    description: t("homeDescription"),
    alternates: getPageAlternates(locale as Locale, "/"),
  };
}

export default async function HomePage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale as Locale);

  return (
    <>
      <Hero />
      <CategoryStrip />
      <PropertyManagementTeaser />
      <AboutIntro />
      <FeaturedListings />
      <GuidesTeaser />
      <AboutSpecialization />
      <AboutWhyChoose />
      <AboutClosing />
      <Stats />
      <HomeFaq />
      <CTA />
    </>
  );
}
