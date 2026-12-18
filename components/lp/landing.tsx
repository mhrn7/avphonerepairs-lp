"use client"

import type React from "react"
import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import Image from "next/image"
import { Check, ChevronDown, Clock, Lock, MapPin, MessageCircle, Phone, Send, Star } from "lucide-react"
import { PAGES, PHOTOS, STORE, common, type Lang } from "@/lib/lp-content"
import { trackContact } from "@/lib/lp-tracking"
import { currentGclid, sendAdsConversion, sendToCrm } from "@/lib/crm"

// AV palette (from avphonerepairllc.com: navy #0A1428, blue #0071E3/#0A5FD0, light blue #5DB4FF, star gold #F5A623)
const NAVY = "#0E1A2F"
const DEEP = "#0A1428"
const ROYAL = "#0A5FD0"
const YELLOW = "#5DB4FF"
const GOLD = "#F5A623"
const CREAM = "#F5F8FC"

// Mon-Sat 8-21, Sun 9-19 (Philadelphia time)
function useOpenStatus() {
  const [open, setOpen] = useState<boolean | null>(null)
  useEffect(() => {
    const now = new Date(new Date().toLocaleString("en-US", { timeZone: "America/New_York" }))
    const d = now.getDay()
    const h = now.getHours() + now.getMinutes() / 60
    const [a, b] = d === 0 ? [9, 19] : [8, 21]
    setOpen(h >= a && h < b)
  }, [])
  return open
}

export default function Landing({ slug }: { slug: string }) {
  const lang: Lang = "en"
  const router = useRouter()
  const [form, setForm] = useState({ name: "", phone: "", email: "", service: "", device: "", message: "", company: "" })
  const [sending, setSending] = useState(false)
  const [formError, setFormError] = useState(false)
  const [showLoading, setShowLoading] = useState(true)
  const open = useOpenStatus()
  const [slide, setSlide] = useState(0)
  const [slidesReady, setSlidesReady] = useState(false)

  useEffect(() => {
    const t = setTimeout(() => setShowLoading(false), 3000)
    return () => clearTimeout(t)
  }, [])

  const page = PAGES[slug][lang]
  const slides = Array.from(new Set([page.hero, ...page.photos]))

  useEffect(() => {
    if (showLoading) return
    const r = setTimeout(() => setSlidesReady(true), 800)
    const t = setInterval(() => setSlide((n) => (n + 1) % slides.length), 5000)
    return () => {
      clearTimeout(r)
      clearInterval(t)
    }
  }, [showLoading, slides.length])
  const c = page.copy
  const k = common(lang)

  const onCall = (where: string) => trackContact("call", slug, lang, where)
  const onBook = (where: string) => trackContact("book", slug, lang, where)
  const onMap = (where: string) => trackContact("directions", slug, lang, where)
  const goForm = (where: string) => {
    trackContact("form_open", slug, lang, where)
    document.getElementById("assessment")?.scrollIntoView({ behavior: "smooth", block: "start" })
  }
  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setSending(true)
    setFormError(false)
    try {
      const r = await fetch("/api/lead", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...form, page: window.location.href, gclid: currentGclid() }) })
      if (!r.ok) throw new Error("fail")
      trackContact("form_submit", slug, lang, "assessment_form")
      sendAdsConversion("form", { email: form.email, phone: form.phone })
      // cópia de reserva pelo navegador (o painel ignora repetição em 30 min)
      sendToCrm("form", { name: form.name, phone: form.phone, email: form.email || undefined, message: [form.service && `Service: ${form.service}`, form.device && `Device: ${form.device}`, form.message && `Issue: ${form.message}`].filter(Boolean).join(" | "), label: "assessment_form" })
      router.push("/thank-you")
    } catch {
      setFormError(true)
    } finally {
      setSending(false)
    }
  }

  if (showLoading) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center" style={{ background: `linear-gradient(135deg, ${ROYAL}, ${NAVY} 55%, ${DEEP})` }}>
        <div className="space-y-4 text-center">
          <div className="relative mx-auto h-28 w-28">
            <div className="absolute inset-0 rounded-full border-8 border-white/20" />
            <div className="absolute inset-0 animate-spin rounded-full border-8 border-b-transparent border-l-transparent" style={{ borderTopColor: YELLOW, borderRightColor: YELLOW }} />
            <div className="absolute inset-4 flex items-center justify-center rounded-full bg-white">
              <div className="h-10 w-10 rounded-full" style={{ backgroundColor: YELLOW }} />
            </div>
          </div>
          <p className="text-lg font-light text-white">{k.loading}</p>
        </div>
      </div>
    )
  }

  const CallBtn = ({ where, big = false }: { where: string; big?: boolean }) => (
    <a
      href={`tel:${STORE.tel}`}
      onClick={() => onCall(where)}
      className={`flex items-center justify-center gap-2 whitespace-nowrap rounded-xl font-extrabold shadow-lg transition hover:brightness-105 ${big ? "px-6 py-4 text-lg" : "px-5 py-3 text-base"}`}
      style={{ backgroundColor: YELLOW, color: DEEP }}
    >
      <Phone className="h-5 w-5" /> {c.call}
    </a>
  )
  const BookBtn = ({ where, light = false }: { where: string; light?: boolean }) => (
    <a
      href={STORE.book}
      target="_blank"
      rel="noopener noreferrer"
      onClick={() => onBook(where)}
      className={`flex items-center justify-center gap-2 whitespace-nowrap rounded-xl px-6 py-4 font-bold transition hover:brightness-110 ${light ? "bg-white" : "text-white"}`}
      style={light ? { color: NAVY } : { backgroundColor: ROYAL }}
    >
      <MessageCircle className="h-5 w-5" /> {c.book}
    </a>
  )

  const PriceCard = () => (
    <div className="rounded-2xl bg-white p-6 shadow-2xl ring-1 ring-black/5" style={{ color: NAVY }}>
      <p className="text-xl font-black">{c.priceTitle}</p>
      <p className="mt-1 text-sm text-neutral-600">{c.priceNote}</p>
      <div className="mt-5 grid gap-2">
        <CallBtn where="contact_card" />
        <BookBtn where="contact_card" />
        <a href={STORE.mapsSearch} target="_blank" rel="noopener noreferrer" onClick={() => onMap("contact_card")} className="flex items-center justify-center gap-2 rounded-xl border-2 px-5 py-3 font-bold" style={{ borderColor: NAVY }}>
          <MapPin className="h-5 w-5" /> {c.directions}
        </a>
      </div>
      <p className="mt-4 flex items-start gap-2 text-xs text-neutral-600"><Clock className="mt-0.5 h-4 w-4 shrink-0" style={{ color: ROYAL }} /> {k.hours}</p>
    </div>
  )

  return (
    <main className="min-h-screen bg-white pb-20 md:pb-0" style={{ color: NAVY }}>
      <style>{`@keyframes kb{from{transform:scale(1)}to{transform:scale(1.15)}}.kb{animation:kb 12s ease-in-out infinite alternate}@media (prefers-reduced-motion:reduce){.kb{animation:none}}a,button{-webkit-tap-highlight-color:transparent}a:focus-visible,button:focus-visible{outline:3px solid ${YELLOW};outline-offset:2px}`}</style>

      {/* Top bar */}
      <header className="sticky top-0 z-40 text-white shadow" style={{ backgroundColor: NAVY }}>
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3">
          <div className="flex items-baseline text-2xl font-black tracking-tight" aria-label="AV">
            A<span style={{ color: YELLOW }}>V</span>
          </div>
          <a href={`tel:${STORE.tel}`} onClick={() => onCall("header")} className="flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-bold" style={{ backgroundColor: YELLOW, color: DEEP }}>
            <Phone className="h-4 w-4" /> <span className="hidden min-[380px]:inline">{STORE.phone}</span><span className="min-[380px]:hidden">Call</span>
          </a>
        </div>
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden text-white">
        <div className="absolute inset-0">
          {slides.map((src, i) =>
            i === 0 || slidesReady ? (
              <div key={src} className={`absolute inset-0 transition-opacity duration-[1500ms] ${i === slide ? "opacity-100" : "opacity-0"}`}>
                <Image src={src} alt="" fill priority={i === 0} sizes="100vw" quality={72} className="kb object-cover" />
              </div>
            ) : null,
          )}
          <div className="absolute inset-0" style={{ background: "linear-gradient(180deg, rgba(10,20,40,.72), rgba(14,26,47,.50) 50%, rgba(10,20,40,.86))" }} />
        </div>
        <div className="relative mx-auto grid max-w-6xl items-center gap-10 px-4 pb-14 pt-8 md:min-h-[560px] md:pb-20 md:pt-14 lg:min-h-[600px] lg:grid-cols-[1.15fr_.85fr]">
          <div className="max-w-xl space-y-5 lg:max-w-none">
            <div className="flex flex-wrap items-center gap-2 text-sm">
              <span className="inline-flex items-center gap-1 rounded-full bg-black/40 px-3 py-1 font-semibold backdrop-blur">
                <Star className="h-4 w-4" style={{ fill: GOLD, color: GOLD }} /> {STORE.rating} · {STORE.reviews} {k.googleReviews}
              </span>
              {open !== null && (
                <span className={`inline-flex items-center gap-1.5 rounded-full bg-black/40 px-3 py-1 font-semibold backdrop-blur ${open ? "text-green-400" : "text-white/80"}`}>
                  <span className={`h-2 w-2 rounded-full ${open ? "animate-pulse bg-green-400" : "bg-white/60"}`} />
                  {open ? k.openNow : k.closed}
                </span>
              )}
            </div>
            <h1 className="text-[1.9rem] font-black uppercase leading-[1.05] tracking-tight drop-shadow-lg sm:text-5xl lg:text-[3.2rem]">{c.h1}</h1>
            <p className="text-base leading-relaxed text-white/90 md:text-lg">{c.sub}</p>
            <div className="grid gap-3 sm:grid-cols-2 lg:flex lg:flex-wrap lg:items-center">
              <CallBtn where="hero" big />
              <BookBtn where="hero" light />
              <button type="button" onClick={() => goForm("hero")} className="flex items-center justify-center gap-2 rounded-xl border-2 border-white/70 px-6 py-4 font-bold text-white transition hover:bg-white/10">
                <Send className="h-5 w-5" /> Free assessment
              </button>
            </div>
            <ul className="grid gap-1.5 pt-1 text-sm text-white/90 sm:grid-cols-3 sm:gap-3">
              {c.trust.map((t) => (
                <li key={t} className="flex items-center gap-2"><Check className="h-4 w-4 shrink-0" style={{ color: YELLOW }} /> {t}</li>
              ))}
            </ul>
          </div>
          <div className="hidden lg:block"><PriceCard /></div>
        </div>
      </section>

      {/* Services */}
      <section className="mx-auto max-w-6xl px-4 py-12 md:py-16">
        <details className="group rounded-2xl border-2 border-neutral-200 open:border-[#0A5FD0]">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 rounded-2xl px-5 py-5 text-2xl font-black md:text-3xl [&::-webkit-details-marker]:hidden">
            {c.servicesTitle}
            <ChevronDown className="h-7 w-7 shrink-0 transition group-open:rotate-180" style={{ color: ROYAL }} />
          </summary>
          <div className="flex flex-wrap gap-2 px-5 pb-5">
            {page.services.map((s) => (
              <span key={s.title} className="inline-flex items-center gap-2 rounded-full border border-neutral-200 px-4 py-2 text-sm font-semibold"><Check className="h-4 w-4" style={{ color: ROYAL }} /> {s.title}</span>
            ))}
          </div>
        </details>
        <div className="mt-6 grid gap-3 sm:grid-cols-2 md:flex">
          <CallBtn where="services" />
          <button type="button" onClick={() => goForm("services")} className="flex items-center justify-center gap-2 whitespace-nowrap rounded-xl px-6 py-4 font-bold text-white transition hover:brightness-110" style={{ backgroundColor: ROYAL }}>
            <Send className="h-5 w-5" /> Free assessment
          </button>
        </div>
      </section>

      {/* Assessment form */}
      <section id="assessment" className="scroll-mt-20 px-4 py-12 text-white md:py-16" style={{ backgroundColor: DEEP }}>
        <div className="mx-auto grid max-w-6xl gap-8 lg:grid-cols-[.9fr_1.1fr] lg:items-center">
          <div className="space-y-3">
            <p className="text-xs font-bold uppercase tracking-widest" style={{ color: YELLOW }}>Free assessment</p>
            <h2 className="text-3xl font-black leading-tight md:text-4xl">Tell us what happened to your device</h2>
            <p className="text-white/75">Send the quick form and we get back to you with a price. Prefer to talk? Call the store.</p>
            <ul className="space-y-2 pt-1 text-sm text-white/85">
              {c.trust.map((t) => (
                <li key={t} className="flex items-center gap-2"><Check className="h-4 w-4" style={{ color: YELLOW }} /> {t}</li>
              ))}
            </ul>
          </div>
          <form onSubmit={submit} className="rounded-2xl bg-white p-5 shadow-2xl md:p-6" style={{ color: NAVY }}>
            <input type="text" name="company" value={form.company} onChange={(e) => setForm({ ...form, company: e.target.value })} className="hidden" tabIndex={-1} autoComplete="off" aria-hidden="true" />
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="block text-sm font-semibold">Full name
                <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="mt-1 w-full rounded-lg border-2 border-neutral-200 px-3 py-2.5 text-base font-normal outline-none focus:border-[#0A5FD0]" autoComplete="name" />
              </label>
              <label className="block text-sm font-semibold">Phone number
                <input required type="tel" inputMode="tel" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="mt-1 w-full rounded-lg border-2 border-neutral-200 px-3 py-2.5 text-base font-normal outline-none focus:border-[#0A5FD0]" autoComplete="tel" />
              </label>
              <label className="block text-sm font-semibold sm:col-span-2">Email address (optional)
                <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="mt-1 w-full rounded-lg border-2 border-neutral-200 px-3 py-2.5 text-base font-normal outline-none focus:border-[#0A5FD0]" autoComplete="email" />
              </label>
              <label className="block text-sm font-semibold">What do you need?
                <select required value={form.service} onChange={(e) => setForm({ ...form, service: e.target.value })} className="mt-1 w-full rounded-lg border-2 border-neutral-200 bg-white px-3 py-2.5 text-base font-normal outline-none focus:border-[#0A5FD0]">
                  <option value="">Select one</option>
                  {[...page.services.map((s) => s.title), "Other"].map((o) => <option key={o} value={o}>{o}</option>)}
                </select>
              </label>
              <label className="block text-sm font-semibold">Device model (optional)
                <input value={form.device} onChange={(e) => setForm({ ...form, device: e.target.value })} className="mt-1 w-full rounded-lg border-2 border-neutral-200 px-3 py-2.5 text-base font-normal outline-none focus:border-[#0A5FD0]" />
              </label>
              <label className="block text-sm font-semibold sm:col-span-2">Describe what's going on
                <textarea rows={3} value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} className="mt-1 w-full resize-none rounded-lg border-2 border-neutral-200 px-3 py-2.5 text-base font-normal outline-none focus:border-[#0A5FD0]" />
              </label>
            </div>
            {formError && <p className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">Something went wrong. Please call us at {STORE.phone}.</p>}
            <button type="submit" disabled={sending} className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl py-4 text-lg font-extrabold shadow-lg transition hover:brightness-105 disabled:opacity-60" style={{ backgroundColor: YELLOW, color: DEEP }}>
              <Send className="h-5 w-5" /> {sending ? "Sending..." : "Send assessment request"}
            </button>
            <p className="mt-3 flex items-center justify-center gap-1.5 text-xs text-neutral-500"><Lock className="h-3.5 w-3.5" /> Your information is kept private and never shared.</p>
          </form>
        </div>
      </section>

      {/* Reviews */}
      <section style={{ backgroundColor: CREAM }}>
        <div className="mx-auto max-w-6xl px-4 py-12 md:py-16">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
            <h2 className="text-2xl font-black md:text-3xl">{c.reviewsTitle}</h2>
            <span className="inline-flex items-center gap-1 text-sm font-semibold">
              <Star className="h-4 w-4" style={{ fill: GOLD, color: GOLD }} /> {STORE.rating} · {STORE.reviews} {k.googleReviews}
            </span>
          </div>
          <div className="grid gap-4 md:grid-cols-3">
            {page.reviews.slice(0, 3).map((r, i) => (
              <figure key={i} className="rounded-2xl border border-neutral-200 bg-white p-6 shadow-sm">
                <div className="mb-2 flex gap-0.5">{Array.from({ length: 5 }).map((_, i) => <Star key={i} className="h-4 w-4" style={{ fill: GOLD, color: GOLD }} />)}</div>
                <blockquote className="text-sm leading-relaxed text-neutral-700">"{r.text}"</blockquote>
                <figcaption className="mt-3 text-sm font-bold">{r.name}</figcaption>
              </figure>
            ))}
          </div>
          <a href={STORE.maps} target="_blank" rel="noopener noreferrer" onClick={() => onMap("reviews")} className="mt-6 inline-block text-sm font-semibold underline underline-offset-4" style={{ color: ROYAL }}>
            {c.seeAll}
          </a>
        </div>
      </section>

      {/* Visit */}
      <section className="mx-auto grid max-w-6xl gap-6 px-4 py-12 md:grid-cols-2 md:py-16">
        <div className="space-y-4">
          <h2 className="text-2xl font-black md:text-3xl">{c.visitTitle}</h2>
          <p className="flex items-start gap-2 font-semibold"><MapPin className="mt-0.5 h-5 w-5 shrink-0" style={{ color: ROYAL }} /> {STORE.address}</p>
          <p className="pl-7 text-sm font-bold" style={{ color: ROYAL }}>{k.landmark}</p>
          <p className="flex items-start gap-2 text-neutral-700"><Clock className="mt-0.5 h-5 w-5 shrink-0" style={{ color: ROYAL }} /> {k.hours}</p>
          <p className="pl-7 text-sm text-neutral-600">{c.visitText}</p>
          <div className="grid gap-3 sm:max-w-md">
            <a href={STORE.mapsSearch} target="_blank" rel="noopener noreferrer" onClick={() => onMap("visit")} className="flex items-center justify-center gap-2 rounded-xl border-2 px-5 py-3 font-bold" style={{ borderColor: NAVY }}>
              <MapPin className="h-5 w-5" /> {c.directions}
            </a>
            <CallBtn where="visit" />
          </div>
        </div>
        <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl"><Image src={PHOTOS.storefront} alt="" fill sizes="(min-width:768px) 50vw, 100vw" quality={75} className="object-cover" /></div>
      </section>

      <footer className="px-4 py-8 text-center text-sm text-white/60" style={{ backgroundColor: DEEP }}>
        <p className="font-bold text-white">AV · PHILADELPHIA</p>
        <p className="mt-1 flex items-center justify-center gap-1.5"><MapPin className="h-4 w-4 shrink-0" style={{ color: YELLOW }} /> {STORE.address} · {k.landmark}</p>
        <p className="mt-1 flex items-center justify-center gap-1.5"><Clock className="h-4 w-4 shrink-0" style={{ color: YELLOW }} /> {k.hours}</p>
        <p className="mt-1"><a href={`tel:${STORE.tel}`} onClick={() => onCall("footer")}>{STORE.phone}</a></p>
      </footer>

      {/* Sticky mobile action bar */}
      <nav className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-3 border-t border-white/10 text-xs font-bold text-white md:hidden" style={{ backgroundColor: NAVY, paddingBottom: "env(safe-area-inset-bottom)" }}>
        <a href={`tel:${STORE.tel}`} onClick={() => onCall("sticky")} className="flex flex-col items-center gap-1 py-2.5" style={{ backgroundColor: YELLOW, color: DEEP }}>
          <Phone className="h-5 w-5" /> {k.stickyCall}
        </a>
        <a href={STORE.book} target="_blank" rel="noopener noreferrer" onClick={() => onBook("sticky")} className="flex flex-col items-center gap-1 py-2.5" style={{ backgroundColor: ROYAL }}>
          <MessageCircle className="h-5 w-5" /> {k.stickyBook}
        </a>
        <a href={STORE.mapsSearch} target="_blank" rel="noopener noreferrer" onClick={() => onMap("sticky")} className="flex flex-col items-center gap-1 py-2.5">
          <MapPin className="h-5 w-5" /> {k.stickyMap}
        </a>
      </nav>
    </main>
  )
}
