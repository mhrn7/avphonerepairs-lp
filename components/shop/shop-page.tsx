"use client"

// Ligação da página com o tracking desta loja (CRM do painel, Google Ads e dataLayer).
import { useRouter } from "next/navigation"
import Shop, { type Contact, type Lang, type Lead, type ShopConfig } from "./shop"
import { currentGclid, sendAdsConversion, sendToCrm } from "@/lib/crm"
import { trackContact } from "@/lib/lp-tracking"

const config: ShopConfig = {
  "theme": {
    "primary": "#0071E3",
    "deep": "#0A1428",
    "hero": "#F3F6FB",
    "onHero": "#0E1A2F",
    "accent": "#0071E3",
    "onAccent": "#FFFFFF",
    "spark": "#5DB4FF",
    "page": "#FFFFFF",
    "surface": "#F3F6FB"
  },
  "name": "AV",
  "highlight": " Phone",
  "address": "1034 Unruh Ave",
  "city": "Philadelphia, PA 19111",
  "phone": "(215) 833-9982",
  "tel": "+12158339982",
  "wa": "12158339982",
  "maps": "https://www.google.com/maps/search/?api=1&query=avphonerepairs+1034+Unruh+Ave+Philadelphia+PA+19111&query_place_id=ChIJZ66tqKy3xokRgHzVhq82gyU",
  "rating": "4.6",
  "reviewCount": "45",
  "photos": [],
  "reviews": [
    {
      "name": "Google review",
      "text": "Aaron was amazing! ... at a reasonable price and was extremely accommodating!"
    },
    {
      "name": "Google review",
      "text": "... Definitely my go 2 now when it comes to electronics."
    },
    {
      "name": "Google review",
      "text": "... the guy was friendly and very professional I recommend it 100%."
    }
  ],
  "copy": {
    "en": {
      "tagline": "Electronics & Accessories in Philadelphia, PA",
      "listTitle": "We Buy & Sell",
      "list": [
        "Phones",
        "Tablets",
        "Game Consoles",
        "Controllers",
        "Accessories",
        "Chargers & Cables",
        "Cases",
        "Protectors"
      ],
      "pointsTitle": "Simple & Straightforward",
      "points": [
        "Ask what is in stock before you visit",
        "Bring the item you want to sell and get an offer at the counter",
        "Free assessment and a clear price for your device"
      ],
      "whyTitle": "Why Visit Us",
      "why": [
        "Electronics and accessories in Philadelphia. English and Spanish spoken.",
        "Send a WhatsApp or call with what you are looking for, or what you want to sell."
      ],
      "faq": [
        {
          "q": "How do I sell an item?",
          "a": "Bring it in or send us the details. The store takes a look and gives you an offer before anything is agreed."
        },
        {
          "q": "How do I know if you have what I need?",
          "a": "Call or send a request. Stock changes, so we confirm before you come in."
        },
        {
          "q": "Where are you?",
          "a": "1034 Unruh Ave, Philadelphia, PA 19111."
        }
      ],
      "hours": [
        [
          "Mon to Sat",
          "8 AM to 9 PM"
        ],
        [
          "Sunday",
          "9 AM to 7 PM"
        ]
      ],
      "interests": [
        "Phone Service",
        "Tablet Service",
        "Laptop Service",
        "Gaming Console Service",
        "Smartwatch Service",
        "Buy or Sell a Device",
        "Accessories",
        "Other"
      ]
    },
    "es": {
      "tagline": "Electrónicos y Accesorios en Philadelphia, PA",
      "listTitle": "Compra y Venta",
      "list": [
        "Teléfonos",
        "Tablets",
        "Consolas",
        "Controles",
        "Accesorios",
        "Cargadores y Cables",
        "Fundas",
        "Protectores"
      ],
      "pointsTitle": "Simple y Directo",
      "points": [
        "Pregunta qué hay disponible antes de venir",
        "Trae el artículo que quieres vender y recibe una oferta en el mostrador",
        "Evaluación gratuita y precio claro para tu dispositivo"
      ],
      "whyTitle": "Por Qué Visitarnos",
      "why": [
        "Electrónicos y accesorios en Philadelphia. Se habla español e inglés.",
        "Escribe por WhatsApp o llama con lo que buscas o lo que quieres vender."
      ],
      "faq": [
        {
          "q": "¿Cómo vendo un artículo?",
          "a": "Tráelo o escríbenos con los detalles. La tienda lo revisa y te da una oferta antes de cerrar nada."
        },
        {
          "q": "¿Cómo sé si tienen lo que busco?",
          "a": "Llama o envía una solicitud. El inventario cambia, así que confirmamos antes de que vengas."
        },
        {
          "q": "¿Dónde están?",
          "a": "1034 Unruh Ave, Philadelphia, PA 19111."
        }
      ],
      "hours": [
        [
          "Lunes a sábado",
          "8 AM a 9 PM"
        ],
        [
          "Domingo",
          "9 AM a 7 PM"
        ]
      ],
      "interests": [
        "Servicio de Teléfonos",
        "Servicio de Tablets",
        "Servicio de Laptops",
        "Servicio de Consolas",
        "Servicio de Relojes Inteligentes",
        "Comprar o Vender un Dispositivo",
        "Accesorios",
        "Otro"
      ]
    }
  }
}

export default function ShopPage() {
  const router = useRouter()

  // Ligar, rota e WhatsApp já vão para o CRM e o Ads pelo CrmTracker; aqui só o dataLayer.
  const onContact = (kind: Contact, placement: string, lang: Lang) => {
    if (kind === "call") trackContact("call", "shop", lang, placement)
    else if (kind === "directions") trackContact("directions", "shop", lang, placement)
    else if (kind === "whatsapp") trackContact("book", "shop", lang, placement)
    else {
      trackContact("form_open", "shop", lang, placement)
      sendToCrm("quote_click", { label: `Quote button - ${placement}` })
      sendAdsConversion("quote_click")
    }
  }

  const onSubmit = async (lead: Lead) => {
    const r = await fetch("/api/lead", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: lead.name, phone: lead.phone, email: lead.email, service: lead.interest, device: lead.device, message: lead.message, company: lead.company, page: window.location.href, gclid: currentGclid() }),
    })
    if (!r.ok) return false
    trackContact("form_submit", "shop", lead.lang, "quote_form")
    sendAdsConversion("form", { email: lead.email, phone: lead.phone })
    router.push("/thank-you")
    return true
  }

  return <Shop config={config} onContact={onContact} onSubmit={onSubmit} />
}
