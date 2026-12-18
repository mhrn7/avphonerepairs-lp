import type { Metadata } from "next"
import Link from "next/link"

export const metadata: Metadata = { title: "Thank you | AV", robots: { index: false } }

export default function ThankYou() {
  return (
    <main className="flex min-h-screen items-center justify-center px-4 text-center" style={{ backgroundColor: "#0E1A2F", color: "#fff" }}>
      <div className="max-w-md space-y-4">
        <p className="text-sm font-bold uppercase tracking-widest" style={{ color: "#5DB4FF" }}>Request received</p>
        <h1 className="text-3xl font-black">Thanks! We'll get back to you shortly.</h1>
        <p className="text-white/80">Need it faster? Call the store now.</p>
        <a href="tel:+12158339982" className="inline-block rounded-xl px-6 py-4 text-lg font-extrabold" style={{ backgroundColor: "#5DB4FF", color: "#0A1428" }}>Call (215) 833-9982</a>
        <p><Link href="/" className="text-sm underline text-white/70">Back to the page</Link></p>
      </div>
    </main>
  )
}
