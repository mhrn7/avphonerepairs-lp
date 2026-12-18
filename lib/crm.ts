// Envia contatos desta landing page para o CRM do painel Matt4tech (aba Leads da AV Phone Repairs).
// Chave pública de ingestão: só permite registrar contatos deste cliente, nada mais.
export const INGEST_URL = "https://reports.matt4tech.site/api/contacts/ingest"
const CRM_CLIENT = "7b5314f1-b5eb-4542-8ae7-05b188ef4b40"
const CRM_KEY = "cfdc4625289e03b1e5c12bbf"

export type CrmChannel = "website_call" | "directions" | "quote_click" | "whatsapp" | "form"
export type CrmExtra = { name?: string; phone?: string; email?: string; message?: string; label?: string; gclid?: string; page?: string }

function store(): Storage | null {
  try {
    return window.sessionStorage
  } catch {
    return null
  }
}

function visitId(): string {
  const s = store()
  let v = s?.getItem("m4t_visit") || ""
  if (!v) {
    v = Date.now().toString(36) + Math.random().toString(36).slice(2, 8)
    s?.setItem("m4t_visit", v)
  }
  return v
}

export function rememberGclid() {
  if (typeof window === "undefined") return
  const g = new URLSearchParams(window.location.search).get("gclid")
  if (g) store()?.setItem("m4t_gclid", g.slice(0, 200))
  // Anúncio no iPhone costuma chegar sem gclid (gbraid/wbraid): guarda o endereço de entrada para o painel reconhecer.
  if (/[?&](gclid|gbraid|wbraid|gad_source|gad_campaignid)=/.test(window.location.search)) store()?.setItem("m4t_landing", window.location.href.slice(0, 600))
}

export function currentGclid(): string | undefined {
  if (typeof window === "undefined") return undefined
  return store()?.getItem("m4t_gclid") || undefined
}

export function crmPayload(channel: CrmChannel, extra: CrmExtra = {}) {
  const browser = typeof window !== "undefined"
  return {
    client: CRM_CLIENT,
    key: CRM_KEY,
    channel,
    visit: browser ? visitId() : undefined,
    gclid: extra.gclid || currentGclid(),
    landing: typeof window === "undefined" ? undefined : store()?.getItem("m4t_landing") || undefined,
    page: extra.page || (browser ? window.location.pathname : undefined),
    ref: browser ? document.referrer : undefined,
    ...extra,
  }
}

// Navegador: sendBeacon para não atrasar o clique.
export function sendToCrm(channel: CrmChannel, extra: CrmExtra = {}) {
  if (typeof window === "undefined") return
  const body = JSON.stringify(crmPayload(channel, extra))
  try {
    if (channel !== "form" && navigator.sendBeacon && navigator.sendBeacon(INGEST_URL, body)) return
  } catch {}
  fetch(INGEST_URL, { method: "POST", body, keepalive: true, headers: { "Content-Type": "text/plain" } }).catch(() => {})
}

// Servidor (formulário): espera até 8 s e tenta 2 vezes. O painel ignora repetição do mesmo contato em 30 min.
export async function sendToCrmServer(extra: CrmExtra): Promise<boolean> {
  const body = JSON.stringify({ ...crmPayload("form", extra), visit: undefined })
  for (let i = 0; i < 2; i++) {
    try {
      const r = await fetch(INGEST_URL, { method: "POST", headers: { "Content-Type": "application/json" }, body, signal: AbortSignal.timeout(8000) })
      if (r.ok) return true
      console.error("crm ingest", r.status)
    } catch (e) {
      console.error("crm ingest", e)
    }
  }
  return false
}

export function channelForLink(href: string): CrmChannel | null {
  if (/^tel:/i.test(href)) return "website_call"
  if (/^sms:|wa\.me|whatsapp\.com/i.test(href)) return "whatsapp"
  if (/google\.[^/]+\/maps|maps\.app\.goo\.gl|maps\.google|goo\.gl\/maps/i.test(href)) return "directions"
  return null
}

// Conversões do Google Ads (conta AV 660-347-5194), criadas em 27/11/2026.
// Contato (principais): Clique para ligar - LP, WhatsApp - LP, Formulario - LP. Intenção de visita (principal): Rotas - LP.
export const ADS_ID = "AW-18595986326"
const ADS_SEND_TO: Partial<Record<CrmChannel, string>> = {
  website_call: "AW-18595986326/QzgyCNrc1cAdEJb3oKNF",
  whatsapp: "AW-18595986326/pIYoCN3c1cAdEJb3oKNF",
  form: "AW-18595986326/mgbcCNfc1cAdEJb3oKNF",
  directions: "AW-18595986326/1Z0HCODc1cAdEJb3oKNF",
}

type Gtag = (...args: unknown[]) => void

// Conversão otimizada (enhanced conversions) no formulário: e-mail e telefone em formato E.164.
export function sendAdsConversion(channel: CrmChannel, user?: { email?: string; phone?: string }) {
  if (typeof window === "undefined") return
  const sendTo = ADS_SEND_TO[channel]
  const gtag = (window as unknown as { gtag?: Gtag }).gtag
  if (!sendTo || typeof gtag !== "function") return
  try {
    if (user) {
      const digits = (user.phone || "").replace(/\D/g, "")
      const phone = digits.length === 10 ? `+1${digits}` : digits.length === 11 && digits.startsWith("1") ? `+${digits}` : undefined
      const data: Record<string, string> = {}
      if (user.email) data.email = user.email.trim().toLowerCase()
      if (phone) data.phone_number = phone
      if (Object.keys(data).length) gtag("set", "user_data", data)
    }
    gtag("event", "conversion", { send_to: sendTo })
  } catch {}
}
