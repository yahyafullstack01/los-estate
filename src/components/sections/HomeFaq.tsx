import { getTranslations } from "next-intl/server";

const FAQ_KEYS = [
  "foreigners",
  "prices",
  "investment",
  "citizenship",
  "areas",
  "management",
] as const;

export async function HomeFaq() {
  const t = await getTranslations("homeFaq");

  const items = FAQ_KEYS.map((key) => ({
    question: t(`${key}.question`),
    answer: t(`${key}.answer`),
  }));

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.answer,
      },
    })),
  };

  return (
    <section className="border-y border-border bg-surface py-16 sm:py-20">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-3xl text-center">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-brand-gold">
            {t("eyebrow")}
          </p>
          <h2 className="mt-3 font-serif text-3xl sm:text-4xl">{t("title")}</h2>
        </div>

        <dl className="mx-auto mt-12 max-w-3xl space-y-8">
          {items.map((item) => (
            <div key={item.question}>
              <dt className="font-serif text-lg sm:text-xl">{item.question}</dt>
              <dd className="mt-2 text-muted leading-relaxed">{item.answer}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
