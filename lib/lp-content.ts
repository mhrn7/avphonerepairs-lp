// Content for the AV ad landing page (avphonerepairs, Philadelphia). Policy-safe wording (same rules as our other LPs):
// no device brand names, no "repair/fix/broken/cracked/same day/today", no "technical support" wording.
// Physical in-store service only. Review excerpts are trimmed with "..." to leave out brand names.

export type Lang = "en"

// Real store photo from the Google Business Profile (workbench with the teal mat).
export const PHOTOS = {
  storefront: "https://lh3.googleusercontent.com/gps-cs-s/ANWiy9Tjz2Erng3-_Ib9hYkQUazEVUwWJ9G1UoxafnRpmG2mgeR1dXYKsM5wm9htbq7aMgde4yRz9_6kY1-YVY7eJPMDpzS6uTi-P39N0Wt_TVbwyl2HGyKNAEhD4lkSW472kXdHr7Ny4hWay72t=w1600",
}

export const STORE = {
  phone: "(215) 833-9982",
  tel: "+12158339982",
  book: "https://wa.me/12158339982?text=Hi%2C%20I%20saw%20your%20page%20and%20would%20like%20a%20free%20estimate.",
  address: "1034 Unruh Ave, Philadelphia, PA 19111",
  maps: "https://www.google.com/maps/place/?q=place_id:ChIJZ66tqKy3xokRgHzVhq82gyU",
  mapsSearch: "https://www.google.com/maps/search/?api=1&query=avphonerepairs+1034+Unruh+Ave+Philadelphia+PA+19111&query_place_id=ChIJZ66tqKy3xokRgHzVhq82gyU",
  rating: "4.6",
  reviews: "44",
}

type Review = { name: string; text: string }

export type PageContent = {
  slug: string
  hero: string
  photos: string[]
  services: { title: string; text: string; price?: string }[]
  reviews: Review[]
  copy: {
    badge: string
    h1: string
    sub: string
    call: string
    book: string
    trust: string[]
    servicesTitle: string
    stepsTitle: string
    steps: { title: string; text: string }[]
    photosTitle: string
    reviewsTitle: string
    seeAll: string
    visitTitle: string
    visitText: string
    directions: string
    faqTitle: string
    faq: { q: string; a: string }[]
    finalTitle: string
    finalSub: string
    priceTitle: string
    priceNote: string
  }
}

const COMMON = {
  openNow: "Open now",
  closed: "Closed now",
  hours: "Mon to Sat 8 AM to 9 PM · Sun 9 AM to 7 PM",
  landmark: "English & Spanish spoken · Se habla español",
  stickyCall: "Call",
  stickyBook: "WhatsApp",
  stickyMap: "Directions",
  loading: "Loading...",
  googleReviews: "Google reviews",
}
export const common = (_lang: Lang) => COMMON

const phoneCare: PageContent = {
  slug: "phone-care",
  hero: PHOTOS.storefront,
  photos: [],
  services: [
    { title: "Display & glass", text: "Lines on the display, touch not responding or damaged glass." },
    { title: "Battery & power", text: "Drains fast or shuts down early? We check battery health and install a new one." },
    { title: "Charging port", text: "Cable loose or charging only at an angle? We clean or replace the port." },
    { title: "Liquid exposure", text: "Power it off and bring it in as soon as possible." },
    { title: "Game consoles", text: "HDMI port, overheating, thermal paste and full cleaning." },
    { title: "Tablets & laptops", text: "Same care for tablets and laptops. Just ask at the counter." },
  ],
  reviews: [
    { name: "Google review", text: "Aaron was amazing! ... at a reasonable price and was extremely accommodating! I will definitely use him again ... and I recommend him to anybody!" },
    { name: "Google review", text: "While waiting he sent video/photo updates ... and let me know whats going on and how it got like that. ... Definitely my go 2 now when it comes to electronics." },
    { name: "Google review", text: "... in less than 30 minutes the guy was friendly and very professional I recommend it 100%." },
  ],
  copy: {
    badge: "Phone, tablet & console care · Philadelphia",
    h1: "Phone, tablet or console acting up?",
    sub: "Walk in at 1034 Unruh Ave, Philadelphia. Free assessment, the price before any work and warranty on parts. Open 7 days.",
    call: "Call (215) 833-9982",
    book: "WhatsApp",
    trust: ["Free assessment at the counter", "Clear price before any work", "English & Spanish spoken"],
    servicesTitle: "What we handle",
    stepsTitle: "How it works",
    steps: [],
    photosTitle: "Our store",
    reviewsTitle: "What our customers say",
    seeAll: "See all reviews on Google",
    visitTitle: "Visit the store",
    visitText: "Walk-ins welcome 7 days a week. Hablamos español.",
    directions: "Get directions",
    faqTitle: "Quick answers",
    faq: [],
    finalTitle: "Walk in. We check it at the counter.",
    finalSub: "Call now for a free estimate or message us on WhatsApp.",
    priceTitle: "Talk to the store",
    priceNote: "Free assessment. Warranty on parts.",
  },
}

export const PAGES: Record<string, Record<Lang, PageContent>> = { "phone-care": { en: phoneCare } }
