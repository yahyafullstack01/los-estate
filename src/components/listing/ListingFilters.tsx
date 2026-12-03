"use client";

import { useTranslations } from "next-intl";
import { useRouter, usePathname } from "@/i18n/navigation";
import { Link } from "@/i18n/navigation";
import { useSearchParams } from "next/navigation";
import { cn } from "@/lib/utils";
import type { PropertyType, TransactionType } from "@/data/listings";

const CITIES: { slug: string; label: string }[] = [
  { slug: "turkey/alanya", label: "Alanya" },
  { slug: "turkey/gazipasa", label: "Gazipaşa" },
  { slug: "turkey/kargicak", label: "Kargıcak" },
];

export function ListingFilters({
  mode = "all",
}: {
  /** "rent"/"sale" are used on the dedicated /rent and /buy pages, where the
   * transaction is implied by the page itself and shouldn't be a filter. */
  mode?: "all" | "rent" | "sale";
}) {
  const t = useTranslations("listings");
  const tTypes = useTranslations("types");
  const tTx = useTranslations("transactions");
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const transaction = searchParams.get("transaction") ?? "";
  const type = searchParams.get("type") ?? "";
  const beds = searchParams.get("beds") ?? "";
  const rentPrice = searchParams.get("rentPrice") ?? "";
  const salePrice = searchParams.get("salePrice") ?? "";
  const citizenship = searchParams.get("citizenship") ?? "";
  const sort = searchParams.get("sort") ?? "";
  const isPriceSort = sort === "price-asc" || sort === "price-desc";
  const dateSort = isPriceSort ? "" : sort;
  const priceSort = isPriceSort ? sort : "";

  function update(key: string, value: string) {
    const params = new URLSearchParams(searchParams.toString());
    if (value) {
      params.set(key, value);
    } else {
      params.delete(key);
    }
    const qs = params.toString();
    router.push(qs ? `${pathname}?${qs}` : pathname);
  }

  const transactions: { value: TransactionType | ""; label: string }[] = [
    { value: "", label: t("allTransactions") },
    { value: "sale", label: tTx("sale") },
    { value: "rent", label: tTx("rent") },
  ];

  const types: { value: PropertyType | ""; label: string }[] = [
    { value: "", label: t("allTypes") },
    { value: "apartment", label: tTypes("apartment") },
    // No rental hotel inventory today — showing it on /rent would be a dead filter.
    ...(mode === "rent"
      ? []
      : [{ value: "hotel" as const, label: tTypes("hotel") }]),
    { value: "house", label: tTypes("house") },
  ];

  const bedsOptions: { value: string; label: string }[] = [
    { value: "", label: t("allBeds") },
    { value: "1", label: "1+1" },
    { value: "2", label: "2+1" },
    { value: "3", label: "3+1" },
  ];

  const rentPriceOptions: { value: string; label: string }[] = [
    { value: "", label: t("allBeds") },
    { value: "under1000", label: t("rentPriceUnder1000") },
    { value: "1000-2000", label: t("rentPrice1000to2000") },
    { value: "over2000", label: t("rentPriceOver2000") },
  ];

  const salePriceOptions: { value: string; label: string }[] = [
    { value: "", label: t("allBeds") },
    { value: "under300k", label: t("salePriceUnder300k") },
    { value: "300-800k", label: t("salePrice300to800k") },
    { value: "over800k", label: t("salePriceOver800k") },
  ];

  return (
    <div className="rounded-xl border border-border bg-surface p-4 sm:p-5">
      <p className="mb-4 text-sm font-semibold uppercase tracking-wider text-brand-gold">
        {t("filters")}
      </p>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:gap-8">
        {mode === "all" && (
          <div>
            <p className="mb-2 text-xs text-muted">{t("filterTransaction")}</p>
            <div className="flex flex-wrap gap-2">
              {transactions.map((item) => (
                <FilterChip
                  key={item.value || "all-tx"}
                  active={transaction === item.value}
                  onClick={() => update("transaction", item.value)}
                  label={item.label}
                />
              ))}
            </div>
          </div>
        )}
        <div>
          <p className="mb-2 text-xs text-muted">{t("filterType")}</p>
          <div className="flex flex-wrap gap-2">
            {types.map((item) => (
              <FilterChip
                key={item.value || "all-type"}
                active={type === item.value}
                onClick={() => update("type", item.value)}
                label={item.label}
              />
            ))}
          </div>
        </div>
        {mode === "rent" && (
          <div>
            <p className="mb-2 text-xs text-muted">{t("filterBeds")}</p>
            <div className="flex flex-wrap gap-2">
              {bedsOptions.map((item) => (
                <FilterChip
                  key={item.value || "all-beds"}
                  active={beds === item.value}
                  onClick={() => update("beds", item.value)}
                  label={item.label}
                />
              ))}
            </div>
          </div>
        )}
        {mode === "rent" && (
          <div>
            <p className="mb-2 text-xs text-muted">{t("filterRentPrice")}</p>
            <div className="flex flex-wrap gap-2">
              {rentPriceOptions.map((item) => (
                <FilterChip
                  key={item.value || "all-rent-price"}
                  active={rentPrice === item.value}
                  onClick={() => update("rentPrice", item.value)}
                  label={item.label}
                />
              ))}
            </div>
          </div>
        )}
        {mode === "sale" && (
          <div>
            <p className="mb-2 text-xs text-muted">{t("filterSalePrice")}</p>
            <div className="flex flex-wrap gap-2">
              {salePriceOptions.map((item) => (
                <FilterChip
                  key={item.value || "all-sale-price"}
                  active={salePrice === item.value}
                  onClick={() => update("salePrice", item.value)}
                  label={item.label}
                />
              ))}
            </div>
          </div>
        )}
        {mode === "sale" && (
          <div>
            <p className="mb-2 text-xs text-muted">{t("filterCitizenship")}</p>
            <div className="flex flex-wrap gap-2">
              <FilterChip
                active={citizenship === "1"}
                onClick={() => update("citizenship", citizenship === "1" ? "" : "1")}
                label={t("citizenshipEligible")}
              />
            </div>
          </div>
        )}
        <div>
          <p className="mb-2 text-xs text-muted">{t("filterCity")}</p>
          <div className="flex flex-wrap gap-2">
            {CITIES.map((item) => (
              <Link
                key={item.slug}
                href={`/locations/${item.slug}`}
                className="rounded-full bg-surface-muted px-3 py-1.5 text-sm text-muted transition-colors hover:text-foreground"
              >
                {item.label}
              </Link>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-5 flex flex-col gap-4 border-t border-border pt-5 sm:flex-row sm:gap-8">
        <div>
          <p className="mb-2 text-xs text-muted">{t("filterSortDate")}</p>
          <select
            value={dateSort}
            onChange={(e) => update("sort", e.target.value)}
            className="rounded-lg border border-border bg-surface-muted px-3 py-2 text-sm text-foreground outline-none transition-colors focus:border-brand-gold"
          >
            <option value="">{t("sortNewest")}</option>
            <option value="oldest">{t("sortOldest")}</option>
          </select>
        </div>

        <div>
          <p className="mb-2 text-xs text-muted">{t("filterSortPrice")}</p>
          <select
            value={priceSort}
            onChange={(e) => update("sort", e.target.value)}
            className="rounded-lg border border-border bg-surface-muted px-3 py-2 text-sm text-foreground outline-none transition-colors focus:border-brand-gold"
          >
            <option value="">{t("sortPriceDefault")}</option>
            <option value="price-asc">{t("sortPriceAsc")}</option>
            <option value="price-desc">{t("sortPriceDesc")}</option>
          </select>
        </div>
      </div>
    </div>
  );
}

function FilterChip({
  active,
  onClick,
  label,
}: {
  active: boolean;
  onClick: () => void;
  label: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "rounded-full px-3 py-1.5 text-sm transition-colors",
        active
          ? "bg-brand-gold text-brand-teal font-medium"
          : "bg-surface-muted text-muted hover:text-foreground"
      )}
    >
      {label}
    </button>
  );
}
