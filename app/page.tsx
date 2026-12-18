import type { Metadata } from "next"
import ShopPage from "@/components/shop/shop-page"

export const metadata: Metadata = {
  title: "Electronics & Accessories in Philadelphia, PA | AV Phone",
  description: "Buy and sell electronics and accessories at 1034 Unruh Ave, Philadelphia.",
}

export default function Page() {
  return <ShopPage />
}
