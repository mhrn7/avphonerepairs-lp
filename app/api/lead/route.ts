import { sendToCrmServer } from "@/lib/crm"

// Formulário da LP: vai para o CRM do painel (aba Leads da AV Phone Repairs). O painel avisa a loja por e-mail.
export async function POST(req: Request) {
  let d: Record<string, string> = {}
  try {
    d = await req.json()
  } catch {
    return Response.json({ ok: false }, { status: 400 })
  }
  const name = (d.name || "").trim().slice(0, 100)
  const phone = (d.phone || "").trim().slice(0, 30)
  if (!name || phone.replace(/\D/g, "").length < 10) return Response.json({ ok: false }, { status: 400 })
  if (d.company) return Response.json({ ok: true }) // honeypot

  const message = [
    d.service && `Service: ${d.service.slice(0, 80)}`,
    d.device && `Device: ${d.device.slice(0, 80)}`,
    d.message && `Issue: ${d.message.slice(0, 900)}`,
  ].filter(Boolean).join(" | ")

  const ok = await sendToCrmServer({
    name,
    phone,
    email: (d.email || "").slice(0, 120) || undefined,
    message,
    gclid: (d.gclid || "").slice(0, 200) || undefined,
    page: (d.page || "").slice(0, 300) || undefined,
    label: "assessment_form",
  })
  return ok ? Response.json({ ok: true }) : Response.json({ ok: false }, { status: 502 })
}
