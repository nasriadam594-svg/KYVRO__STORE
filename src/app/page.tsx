import { ensureProducts } from "@/db/seed";
import { SEED_PRODUCTS } from "@/db/schema";
import Store from "@/components/Store";

export const dynamic = "force-dynamic";

async function getProducts() {
  try {
    const rows = await ensureProducts();
    return rows.map((r) => ({
      id: r.id,
      name: r.name,
      price: r.price,
      category: r.category,
      image: r.image,
      colors: (r.colors as string[] | null) ?? [],
      colorImages: (r.colorImages as Record<string, string> | null) ?? {},
      badge: r.badge ?? "",
      description: r.description ?? "",
    }));
  } catch (e) {
    console.error("getProducts fallback", e);
    return SEED_PRODUCTS.map((p, i) => ({
      id: i + 1,
      name: p.name,
      price: p.price,
      category: p.category,
      image: p.image,
      colors: p.colors ?? [],
      colorImages: p.colorImages ?? {},
      badge: "",
      description: "Premium streetwear piece — high quality, comfort, limited drop. Made for those who move different.",
    }));
  }
}

export default async function HomePage() {
  const initialProducts = await getProducts();
  return <Store initialProducts={initialProducts} />;
}
