// Tracking for the AV ad landing page. Pushes events to dataLayer; Google Ads conversions and CRM live in lib/crm.ts.
type Channel = "call" | "book" | "directions" | "form_open" | "form_submit"

const LEGACY_EVENT: Record<Channel, string> = {
  call: "phone_call",
  book: "book_appointment",
  directions: "get_directions",
  form_open: "get_instant_quote",
  form_submit: "form_submission",
}

export function trackContact(channel: Channel, page: string, lang: string, placement: string) {
  if (typeof window === "undefined") return
  const w = window as unknown as { dataLayer?: Record<string, unknown>[] }
  w.dataLayer = w.dataLayer || []
  const base = { lp_page: page, language: lang, placement, page_url: window.location.href }
  w.dataLayer.push({ event: LEGACY_EVENT[channel], button_category: channel, ...base })
  w.dataLayer.push({ event: "lp_contact", contact_channel: channel, ...base })
}
