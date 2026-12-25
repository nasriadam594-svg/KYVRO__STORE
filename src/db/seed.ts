import { db } from "@/db";
import { products, SEED_PRODUCTS } from "@/db/schema";

/** Seeds the catalog once if the table is empty; preserves stored colors/options afterwards. */
export async function ensureProducts() {
  let rows = await db.select().from(products).orderBy(products.id);

  if (rows.length === 0) {
    await db.insert(products).values(
      SEED_PRODUCTS.map((p) => ({
        name: p.name,
        price: p.price,
        category: p.category,
        image: p.image,
        colors: p.colors ?? [],
        colorImages: p.colorImages ?? {},
      }))
    );
    rows = await db.select().from(products).orderBy(products.id);
  }
  return rows;
}
