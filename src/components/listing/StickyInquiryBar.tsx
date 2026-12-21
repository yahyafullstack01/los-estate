"use client";

import { WhatsAppLink } from "@/components/contact/WhatsAppLink";

interface StickyInquiryBarProps {
  priceLabel: string;
  whatsappLabel: string;
  whatsappPrefill: string;
  inquireLabel: string;
}

/** Mobile-only sticky CTA so price + lead actions stay reachable without scrolling to the bottom. */
export function StickyInquiryBar({
  priceLabel,
  whatsappLabel,
  whatsappPrefill,
  inquireLabel,
}: StickyInquiryBarProps) {
  return (
    <div className="fixed inset-x-0 bottom-0 z-40 flex items-center gap-2 border-t border-border bg-surface/95 px-3 py-2.5 backdrop-blur [padding-bottom:calc(0.625rem+env(safe-area-inset-bottom))] sm:hidden">
      <p className="min-w-0 flex-1 truncate text-base font-semibold text-brand-gold">
        {priceLabel}
      </p>
      <a
        href="#inquire"
        className="inline-flex shrink-0 items-center justify-center rounded-lg border border-brand-gold px-3 py-2 text-sm font-semibold text-brand-gold"
      >
        {inquireLabel}
      </a>
      <WhatsAppLink
        label={whatsappLabel}
        prefill={whatsappPrefill}
        size="sm"
        trackLabel="sticky_mobile_bar"
        className="shrink-0 rounded-lg"
      />
    </div>
  );
}
