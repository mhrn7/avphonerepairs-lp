"use client"

// Página de compra e venda no formato de local.tchydoral.com.
// O tracking de cada loja entra por onContact e onSubmit (ver o arquivo da rota).
import { useEffect, useState, type CSSProperties, type FormEvent, type ReactNode } from "react"

export type Lang = "en" | "es"
export type Contact = "call" | "whatsapp" | "directions" | "quote_click"
export type Lead = { name: string; phone: string; email: string; interest: string; device: string; message: string; company: string; lang: Lang }

type Copy = {
  tagline: string
  listTitle: string
  list: string[]
  pointsTitle: string
  points: string[]
  whyTitle: string
  why: string[]
  faq: { q: string; a: string }[]
  hours: [string, string][]
  interests: string[]
}

export type ShopConfig = {
  name: string
  highlight: string
  // cores tiradas do site principal de cada loja
  theme: { primary: string; deep: string; hero: string; onHero: string; accent: string; onAccent: string; spark: string; page: string; surface: string }
  address: string
  city: string
  phone: string
  tel: string
  wa?: string
  maps: string
  rating: string
  reviewCount: string
  photos: string[]
  reviews: { name: string; text: string }[]
  copy: Record<Lang, Copy>
}

const UI = {
  en: {
    badge: "BUY / SELL / TRADE",
    big: "NEED HELP WITH YOUR GADGET?",
    sub: "GET A QUICK QUOTE HERE",
    button: "GET INSTANT QUOTE",
    note: "Walk in, call or send us a message",
    pricing: "Get Pricing",
    wa: "Chat on WhatsApp",
    directions: "Get Directions",
    hours: "HOURS",
    faq: "Frequently Asked Questions",
    reviews: "What Our Customers Say",
    google: "Google reviews",
    final: "Buying or selling? Talk to the store.",
    formTitle: "Request an Assessment",
    fName: "Full Name",
    fPhone: "Phone Number",
    fEmail: "Email Address",
    fInterest: "Service Type",
    fSelect: "Select a service",
    fDevice: "Device Model (Optional)",
    fMessage: "Tell Us What You Need",
    send: "Send Assessment Request",
    sending: "Sending...",
    ok: "Request sent. The store will get back to you.",
    error: "Something went wrong. Please call us.",
    close: "Close",
  },
  es: {
    badge: "COMPRA / VENTA / CAMBIO",
    big: "¿NECESITAS AYUDA CON TU DISPOSITIVO?",
    sub: "PIDE TU COTIZACIÓN AQUÍ",
    button: "OBTENER COTIZACIÓN",
    note: "Visítanos, llama o escríbenos",
    pricing: "Obtener Precio",
    wa: "Chatear en WhatsApp",
    directions: "Cómo Llegar",
    hours: "HORARIO",
    faq: "Preguntas Frecuentes",
    reviews: "Lo Que Dicen Nuestros Clientes",
    google: "reseñas en Google",
    final: "¿Compras o vendes? Habla con la tienda.",
    formTitle: "Pedir Evaluación",
    fName: "Nombre Completo",
    fPhone: "Teléfono",
    fEmail: "Correo Electrónico",
    fInterest: "Tipo de Servicio",
    fSelect: "Elige un servicio",
    fDevice: "Modelo del Dispositivo (opcional)",
    fMessage: "Cuéntanos qué necesitas",
    send: "Enviar Solicitud",
    sending: "Enviando...",
    ok: "Solicitud enviada. La tienda te responderá.",
    error: "Algo salió mal. Llámanos.",
    close: "Cerrar",
  },
}

const EMPTY = { name: "", phone: "", email: "", interest: "", device: "", message: "", company: "" }
const HERO = "bg-[var(--h)] text-[var(--oh)]"
const DARK = "bg-[var(--d)] text-white"
const ACTION = "bg-[var(--a)] text-[var(--oa)]"
const FIELD = "w-full rounded-lg border-2 border-gray-300 bg-white px-4 py-3 text-gray-900 focus:border-[var(--p)] focus:outline-none"

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="block text-left">
      <span className="mb-2 block text-sm font-semibold text-gray-700">{label}</span>
      {children}
    </label>
  )
}

export default function Shop({
  config,
  onContact,
  onSubmit,
}: {
  config: ShopConfig
  onContact: (kind: Contact, placement: string, lang: Lang) => void
  onSubmit: (lead: Lead) => Promise<boolean>
}) {
  const [lang, setLang] = useState<Lang>("en")
  const [open, setOpen] = useState(false)
  const [state, setState] = useState<"idle" | "sending" | "ok" | "error">("idle")
  const [form, setForm] = useState(EMPTY)
  const [loading, setLoading] = useState(true)
  useEffect(() => {
    const id = setTimeout(() => setLoading(false), 3000)
    return () => clearTimeout(id)
  }, [])
  const t = UI[lang]
  const c = config.copy[lang]
  const tel = `tel:${config.tel}`
  const wa = config.wa ? `https://wa.me/${config.wa}` : null

  const quote = (placement: string) => {
    onContact("quote_click", placement, lang)
    setState("idle")
    setOpen(true)
  }

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    setState("sending")
    let ok = false
    try {
      ok = await onSubmit({ ...form, lang })
    } catch {}
    setState(ok ? "ok" : "error")
    if (ok) setForm(EMPTY)
  }

  const set = (key: keyof typeof EMPTY) => (e: { target: { value: string } }) => setForm({ ...form, [key]: e.target.value })

  const quoteButton = (placement: string) => (
    <button type="button" onClick={() => quote(placement)} className="cursor-pointer rounded-lg bg-[var(--a)] px-8 py-4 text-base font-bold text-[var(--oa)] shadow-lg transition hover:scale-105 hover:brightness-95 md:text-lg">
      {t.button}
    </button>
  )

  return (
    <main className="min-h-screen bg-[var(--bg)] text-gray-900" style={{ "--p": config.theme.primary, "--d": config.theme.deep, "--a": config.theme.accent, "--oa": config.theme.onAccent, "--h": config.theme.hero, "--oh": config.theme.onHero, "--s": config.theme.spark, "--bg": config.theme.page, "--sf": config.theme.surface } as CSSProperties}>
      {loading && (
        <div role="status" className={`${DARK} fixed inset-0 z-[100] flex flex-col items-center justify-center gap-6 text-white`}>
          <div className="h-24 w-24 animate-spin rounded-full border-8 border-white/20 border-t-[var(--s)]" />
          <p className="text-2xl font-bold">{config.name}{config.highlight}</p>
          <p className="text-sm text-white/80">Loading...</p>
        </div>
      )}
      {open && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 p-4" role="dialog" aria-modal="true">
          <div className="max-h-[92vh] w-full max-w-md overflow-y-auto rounded-2xl bg-white shadow-2xl">
            <div className={`${DARK} sticky top-0 flex items-center justify-between p-5 text-white`}>
              <h2 className="text-xl font-bold">{t.formTitle}</h2>
              <button type="button" onClick={() => setOpen(false)} aria-label={t.close} className="rounded-lg px-2 py-1 hover:bg-white/20">✕</button>
            </div>
            <div className="p-6">
              {state === "ok" ? (
                <p className="py-8 text-center text-lg font-semibold text-green-600">{t.ok}</p>
              ) : (
                <form onSubmit={submit} className="space-y-4">
                  <Field label={t.fName}><input className={FIELD} required value={form.name} onChange={set("name")} placeholder={t.fName} /></Field>
                  <Field label={t.fPhone}><input className={FIELD} required type="tel" minLength={10} value={form.phone} onChange={set("phone")} placeholder={t.fPhone} /></Field>
                  <Field label={t.fEmail}><input className={FIELD} required type="email" value={form.email} onChange={set("email")} placeholder={t.fEmail} /></Field>
                  <Field label={t.fInterest}>
                    <select className={FIELD} required value={form.interest} onChange={set("interest")}>
                      <option value="">{t.fSelect}</option>
                      {c.interests.map((label, i) => (
                        <option key={label} value={config.copy.en.interests[i]}>{label}</option>
                      ))}
                    </select>
                  </Field>
                  <Field label={t.fDevice}><input className={FIELD} value={form.device} onChange={set("device")} placeholder={t.fDevice} /></Field>
                  <Field label={t.fMessage}><textarea className={`${FIELD} resize-none`} required rows={4} value={form.message} onChange={set("message")} placeholder={t.fMessage} /></Field>
                  <input className="hidden" tabIndex={-1} autoComplete="off" aria-hidden="true" value={form.company} onChange={set("company")} />
                  {state === "error" && <p className="text-sm font-semibold text-red-600">{t.error}</p>}
                  <button type="submit" disabled={state === "sending"} className={`${ACTION} w-full rounded-lg py-3 font-bold disabled:opacity-50`}>
                    {state === "sending" ? t.sending : t.send}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      )}

      <section className={`${HERO} w-full py-14 md:py-20`}>
        <div className="mx-auto max-w-4xl px-4 text-center">
          <div className="mb-6 inline-block rounded-full border border-current px-4 py-2 text-sm font-semibold">{t.badge}</div>
          <h1 className="mb-5 text-3xl font-bold md:text-5xl">{t.big}</h1>
          <p className="mb-8 text-lg opacity-90 md:text-2xl">{t.sub}</p>
          {quoteButton("hero")}
          <p className="mt-5 text-sm opacity-80 md:text-base">{t.note}</p>
        </div>
      </section>

      {config.photos.length > 0 && (
        <section className="w-full bg-[var(--d)] py-6 md:py-8">
          <div className={`mx-auto grid max-w-6xl gap-2 px-4 md:gap-4 ${config.photos.length > 1 ? "grid-cols-2" : "max-w-3xl grid-cols-1"} ${config.photos.length > 2 ? "md:grid-cols-4" : ""}`}>
            {config.photos.map((src) => (
              <img key={src} src={src} alt={`${config.name}${config.highlight}`} className={`w-full rounded-lg object-cover ${config.photos.length > 1 ? "h-48 md:h-96" : "h-56 md:h-96"} ${src === "/fachada.jpg" ? "object-top" : ""}`} />
            ))}
          </div>
        </section>
      )}

      <section className="w-full border-b border-gray-200 py-8">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 lg:grid-cols-12">
          <div className="order-2 lg:order-1 lg:col-span-3">
            <h2 className="mb-4 text-lg font-bold md:text-xl">{c.listTitle}</h2>
            <ul className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm text-gray-700 md:text-base">
              {c.list.map((item) => <li key={item}>{item}</li>)}
            </ul>
          </div>
          <div className="order-1 text-center lg:order-2 lg:col-span-6">
            <div className="mb-4 flex justify-center gap-3">
              {(["en", "es"] as const).map((l) => (
                <button key={l} type="button" onClick={() => setLang(l)} className={`rounded-lg px-4 py-2 text-sm font-semibold ${lang === l ? "bg-[var(--p)] text-white shadow-lg" : "bg-gray-200 hover:bg-gray-300"}`}>
                  {l === "en" ? "🇺🇸 English" : "🇪🇸 Español"}
                </button>
              ))}
            </div>
            <p className="mb-2 text-3xl font-bold md:text-5xl">{config.name}<span className="text-[var(--p)]">{config.highlight}</span></p>
            <p className="mb-3 text-gray-700 md:text-lg">{c.tagline}</p>
            <p className="font-semibold"><span className="mr-2 text-yellow-400">★★★★★</span>{config.rating} ({config.reviewCount} {t.google})</p>
            <p className="mt-2 text-sm font-bold tracking-wide text-[var(--p)]">{t.badge}</p>
          </div>
          <div className="order-3 flex flex-col gap-3 lg:col-span-3">
            <a href={tel} onClick={() => onContact("call", "header_pricing", lang)} className="rounded-lg bg-[var(--p)] px-6 py-3 text-center font-bold text-white hover:opacity-90">{t.pricing}</a>
            <a href={tel} onClick={() => onContact("call", "header_phone", lang)} className="rounded-lg bg-[var(--d)] px-6 py-3 text-center font-bold text-white hover:opacity-90">{config.phone}</a>
            {wa && <a href={wa} target="_blank" rel="noopener noreferrer" onClick={() => onContact("whatsapp", "header", lang)} className="rounded-lg bg-[#25D366] px-6 py-3 text-center font-bold text-white hover:bg-[#20BA5A]">{t.wa}</a>}
          </div>
        </div>
      </section>

      <section className="w-full py-10">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <div className={`${HERO} rounded-xl p-8 text-center shadow-xl md:p-12`}>
              <h2 className="mb-4 text-2xl font-bold md:text-4xl">{t.big}</h2>
              <p className="mb-8 text-lg md:text-xl">{t.sub}</p>
              {quoteButton("middle")}
            </div>
          </div>
          <div className="space-y-4 text-center lg:col-span-5">
            <iframe title="Map" src={`https://www.google.com/maps?q=${encodeURIComponent(`${config.address}, ${config.city}`)}&output=embed`} className="h-60 w-full rounded-xl border-0 shadow-lg" loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
            <a href={config.maps} target="_blank" rel="noopener noreferrer" onClick={() => onContact("directions", "map", lang)} className="block font-semibold text-[var(--p)] hover:underline">{t.directions}</a>
            <p className="font-semibold">{config.address}<br /><span className="font-normal text-gray-700">{config.city}</span></p>
            <a href={tel} onClick={() => onContact("call", "contact_block", lang)} className="block text-lg font-semibold text-[var(--p)] hover:underline">{config.phone}</a>
          </div>
        </div>
      </section>

      <section className="w-full border-t border-gray-200 bg-[var(--sf)] py-10">
        <div className="mx-auto grid max-w-6xl gap-10 px-4 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <h2 className="mb-6 text-2xl font-bold text-[var(--p)] md:text-3xl">{c.pointsTitle}</h2>
            <ul className="space-y-4 text-gray-700 md:text-lg">
              {c.points.map((p) => <li key={p} className="flex gap-3"><span className="font-bold text-[var(--p)]">•</span><span>{p}</span></li>)}
            </ul>
          </div>
          <div className="lg:col-span-5">
            <h2 className="mb-6 text-xl font-bold md:text-2xl">{t.hours}</h2>
            {c.hours.map(([day, time]) => (
              <div key={day} className="flex justify-between gap-4 border-b border-gray-200 py-2 text-sm md:text-base">
                <span className="font-semibold">{day}</span><span className="text-gray-700">{time}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="w-full py-12">
        <div className="mx-auto max-w-4xl space-y-4 px-4 text-center">
          <h2 className="mb-6 text-2xl font-bold md:text-4xl">{c.whyTitle}</h2>
          {c.why.map((p) => <p key={p} className="text-gray-700 md:text-lg">{p}</p>)}
        </div>
      </section>

      <section className="w-full bg-[var(--sf)] py-12">
        <div className="mx-auto max-w-4xl space-y-6 px-4">
          <h2 className="text-center text-2xl font-bold md:text-4xl">{t.faq}</h2>
          {c.faq.map((item) => (
            <div key={item.q} className="rounded-xl bg-white p-6 shadow-md">
              <h3 className="mb-3 text-lg font-bold">{item.q}</h3>
              <p className="text-gray-700">{item.a}</p>
            </div>
          ))}
        </div>
      </section>

      {config.reviews.length > 0 && (
        <section className="w-full py-12">
          <div className="mx-auto max-w-6xl px-4">
            <h2 className="mb-8 text-center text-2xl font-bold md:text-4xl">{t.reviews}</h2>
            <div className="grid gap-6 md:grid-cols-3">
              {config.reviews.map((r) => (
                <figure key={r.text} className="space-y-4 rounded-xl bg-[var(--sf)] p-6 shadow-md">
                  <div className="text-xl text-yellow-400">★★★★★</div>
                  <blockquote className="italic text-gray-700">{r.text}</blockquote>
                  <figcaption className="font-semibold">{r.name}</figcaption>
                </figure>
              ))}
            </div>
          </div>
        </section>
      )}

      <section className={`${DARK} w-full py-12 text-center`}>
        <h2 className="mb-6 px-4 text-2xl font-bold md:text-4xl">{t.final}</h2>
        <a href={tel} onClick={() => onContact("call", "final", lang)} className="inline-block rounded-lg bg-[var(--a)] px-10 py-4 text-xl font-bold text-[var(--oa)] hover:scale-105">{config.phone}</a>
      </section>

      <footer className="w-full bg-[var(--d)] py-8 pb-28 text-center text-sm text-gray-400">
        <p className="mb-2 text-lg font-semibold text-white">{config.name}{config.highlight}</p>
        <p>{config.address}, {config.city}</p>
        <a href={tel} onClick={() => onContact("call", "footer", lang)} className="mt-2 inline-block hover:text-white">{config.phone}</a>
      </footer>

      <a
        href={wa ?? tel}
        {...(wa ? { target: "_blank", rel: "noopener noreferrer" } : {})}
        onClick={() => onContact(wa ? "whatsapp" : "call", "floating", lang)}
        aria-label={wa ? t.wa : config.phone}
        className="fixed bottom-5 right-5 z-50 flex h-16 w-16 items-center justify-center rounded-full bg-[#25D366] text-white shadow-2xl hover:scale-110"
      >
        {wa ? (
          <svg className="h-8 w-8" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M3 21l1.6-4.8A9 9 0 1 1 8 19.5z" /></svg>
        ) : (
          <svg className="h-7 w-7" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M6.6 10.8a15 15 0 0 0 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.3.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1A17 17 0 0 1 3 4c0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.3.2 2.5.6 3.6.1.3 0 .7-.2 1z" /></svg>
        )}
      </a>
    </main>
  )
}
