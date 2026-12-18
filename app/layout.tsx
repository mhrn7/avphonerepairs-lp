import type React from "react"
import type { Metadata } from "next"
import { Plus_Jakarta_Sans } from "next/font/google"
import Script from "next/script"
import { CrmTracker } from "@/components/crm-tracker"
import "./globals.css"

const font = Plus_Jakarta_Sans({ subsets: ["latin"], variable: "--font-sans" })

export const metadata: Metadata = {
  title: "Electronics & Accessories in Philadelphia, PA | AV Phone",
  description: "Buy and sell electronics and accessories at 1034 Unruh Ave, Philadelphia.",
}

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className={`${font.className} ${font.variable}`}>
        {children}
        <CrmTracker />
        <Script src="https://www.googletagmanager.com/gtag/js?id=AW-18595986326" strategy="afterInteractive" />
        <Script
          id="gads-tag"
          strategy="afterInteractive"
          dangerouslySetInnerHTML={{
            __html: `window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}window.gtag=gtag;gtag('js',new Date());gtag('config','AW-18595986326',{allow_enhanced_conversions:true});gtag('config','G-TVQ3R3Z5QC');`,
          }}
        />
      </body>
    </html>
  )
}
