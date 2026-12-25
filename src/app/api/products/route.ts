import { ensureProducts } from "@/db/seed";
import { SEED_PRODUCTS } from "@/db/schema";
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const rows = await ensureProducts();
    return NextResponse.json(rows);
  } catch (e) {
    console.error("products GET error", e);
    // Fallback to seed data so storefront never breaks
    return NextResponse.json(
      SEED_PRODUCTS.map((p, i) => ({
        id: i + 1,
        name: p.name,
        price: p.price,
        category: p.category,
        image: p.image,
        colors: p.colors ?? [],
        colorImages: p.colorImages ?? {},
        badge: "",
        description: "Premium streetwear piece — high quality, comfort, limited drop. Made for those who move different.",
      }))
    );
  }
}
