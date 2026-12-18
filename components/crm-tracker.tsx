"use client"

import { useEffect } from "react"
import { channelForLink, rememberGclid, sendAdsConversion, sendToCrm } from "@/lib/crm"

// Registra no CRM do painel (e no Google Ads) os cliques em ligar, mensagem e rota de qualquer ponto da página.
export function CrmTracker() {
  useEffect(() => {
    rememberGclid()
    const onClick = (e: MouseEvent) => {
      const a = (e.target as HTMLElement | null)?.closest?.("a")
      if (!a) return
      const ch = channelForLink(a.getAttribute("href") || "")
      if (!ch) return
      sendToCrm(ch, { label: (a.textContent || "").trim().slice(0, 60) })
      sendAdsConversion(ch)
    }
    document.addEventListener("click", onClick, true)
    return () => document.removeEventListener("click", onClick, true)
  }, [])
  return null
}
