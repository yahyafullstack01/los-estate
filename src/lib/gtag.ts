declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
  }
}

/** Fires a GA4/Google Ads conversion event for a lead action (WhatsApp click, form submit). */
export function trackLeadEvent(
  eventName: "generate_lead" | "whatsapp_click" | "contact_form_submit",
  params?: Record<string, string | undefined>
) {
  if (typeof window === "undefined" || typeof window.gtag !== "function") return;
  window.gtag("event", eventName, params);
}
