import { pgTable, serial, text, integer, timestamp, jsonb } from "drizzle-orm/pg-core";

export const products = pgTable("products", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  price: integer("price").notNull().default(5000),
  category: text("category").notNull(), // hoodies | pants | ensemble
  image: text("image").notNull(),
  colors: jsonb("colors").$type<string[]>().default([]),
  colorImages: jsonb("color_images").$type<Record<string, string>>().default({}),
  badge: text("badge").default(""),
  description: text("description").default(
    "Premium streetwear piece — high quality, comfort, limited drop. Made for those who move different."
  ),
  createdAt: timestamp("created_at").defaultNow(),
});

export const orders = pgTable("orders", {
  id: serial("id").primaryKey(),
  orderNumber: text("order_number").notNull().unique(),
  customerName: text("customer_name").notNull(),
  phone: text("phone").notNull(),
  wilaya: text("wilaya").notNull(),
  commune: text("commune").notNull(),
  address: text("address").notNull(),
  total: integer("total").notNull(),
  deliveryMode: text("delivery_mode").notNull().default("home"), // home | desk
  deliveryFee: integer("delivery_fee").notNull().default(0),
  status: text("status").notNull().default("new"), // new | confirmed | shipped | delivered | cancelled
  rawMessage: text("raw_message"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const orderItems = pgTable("order_items", {
  id: serial("id").primaryKey(),
  orderId: integer("order_id")
    .notNull()
    .references(() => orders.id),
  productId: integer("product_id"),
  productName: text("product_name").notNull(),
  price: integer("price").notNull(),
  qty: integer("qty").notNull().default(1),
  size: text("size").default("L"),
  color: text("color"),
});

export type Product = typeof products.$inferSelect;
export type Order = typeof orders.$inferSelect;
export type OrderItem = typeof orderItems.$inferSelect;

export const SEED_PRODUCTS: Array<{
  name: string;
  price: number;
  category: string;
  image: string;
  colors?: string[];
  colorImages?: Record<string, string>;
}> = [
  {
    name: "KV-H01 — Black Fur Hoodie",
    price: 3400,
    category: "hoodies",
    image: "https://i.postimg.cc/k43nDx70/IMG-20261220-WA0347.jpg",
    colors: ["Black", "Navy Blue", "Pink", "Sky Blue", "Dark Brown"],
    colorImages: {
      Black: "https://i.postimg.cc/k43nDx70/IMG-20261220-WA0347.jpg",
      "Navy Blue": "https://i.postimg.cc/pdnW20Mp/file-00000000eed481f4a134dab1e21dcd1c.png",
      Pink: "https://i.postimg.cc/pLrVSW0r/file-00000000dc8082109d73627e447b1dec.png",
      "Sky Blue": "https://i.postimg.cc/zf9fWsF0/file-00000000e49481f4b656db12c5baaefb.png",
      "Dark Brown": "https://i.postimg.cc/vTyH25jV/file-000000002d5081f484faf439087f6bb7.png",
    },
  },
  { name: "KV-H02 — Fearless Hoodie", price: 4400, category: "hoodies", image: "https://i.postimg.cc/h4YSNWdv/IMG-20261220-WA0002.jpg", colors: ["Black", "White"] },
  {
    name: "KV-H03 — Pink Angelic Hoodie",
    price: 4500,
    category: "hoodies",
    image: "https://i.postimg.cc/Xv6K8z8m/IMG-20261220-WA0341.jpg",
    colors: ["Pink", "Navy Blue", "Sky Blue", "Black"],
    colorImages: {
      Pink: "https://i.postimg.cc/Xv6K8z8m/IMG-20261220-WA0341.jpg",
      "Navy Blue": "https://i.postimg.cc/44Q0hzJz/file-000000001f8c8246a702e7ce3de9db2c.png",
      "Sky Blue": "https://i.postimg.cc/Wz8fLP9Z/1797872135458.jpg",
      Black: "https://i.postimg.cc/HxQhzMbm/1797872120237.jpg",
    },
  },
  { name: "KV-H04 — Black Zip Hoodie", price: 4500, category: "hoodies", image: "https://i.postimg.cc/GmbRSxp7/IMG-20261220-WA0343.jpg" },
  { name: "KV-H06 — Grey Zip Hoodie (SAV)", price: 3400, category: "hoodies", image: "https://i.postimg.cc/d06StgGW/Screenshot-2026-12-22-16-06-40-824-com-instagram-android-edit.jpg" },
  { name: "KV-H07 — Savage Hoodie", price: 4200, category: "hoodies", image: "https://i.postimg.cc/wx1HZkp9/IMG-20261220-WA0006.jpg" },
  { name: "KV-P01 — Drowning Pants", price: 3900, category: "pants", image: "https://i.postimg.cc/nV9rBxMZ/IMG-20261220-WA0005.jpg" },
  { name: "KV-P02 — Street Pants", price: 3300, category: "pants", image: "https://i.postimg.cc/mrSLnPYr/IMG-20261220-WA0001.jpg", colors: ["Black", "White"] },
  { name: "KV-P03 — Dreams Pants", price: 3900, category: "pants", image: "https://i.postimg.cc/66CwBpy1/IMG-20260905-WA0004(3).jpg" },
  { name: "KV-P04 — Blossom Pants", price: 4900, category: "pants", image: "https://i.postimg.cc/7YXFLGDY/IMG-20261220-WA0010.jpg" },
  { name: "KV-P05 — Grey OCS Pants (Style 1)", price: 3900, category: "pants", image: "https://i.postimg.cc/138yhc69/IMG-20261220-WA0012.jpg" },
  { name: "KV-P06 — Black OCS Baggy Pants", price: 3900, category: "pants", image: "https://i.postimg.cc/RFRknNfY/IMG-20261220-WA0013.jpg" },
  { name: "KV-P07 — Black Spider Baggy Pants", price: 3700, category: "pants", image: "https://i.postimg.cc/2ytX4v6m/IMG-20261220-WA0008.jpg" },
  { name: "KV-S01 — New Collection Full Set", price: 5900, category: "ensemble", image: "https://i.postimg.cc/fT1J7hb5/file-00000000064881f4ab77c88356d38c99.png", colors: ["Black", "White"] },
  { name: "KV-H08 — Gothic Zip Hoodie Black", price: 3900, category: "hoodies", image: "https://i.postimg.cc/jdQ3RvBZ/file-00000000a1b082109280a60869419eaf.png" },
  { name: "KV-H09 — Pony Zip Hoodie Grey", price: 3200, category: "hoodies", image: "https://i.postimg.cc/QNRZF662/file-000000008eb882108c62e1ab8b15a4d8.png" },
  { name: "KV-H10 — SAV Zip Hoodie Black", price: 3200, category: "hoodies", image: "https://i.postimg.cc/4y0MV3bV/file-000000003e2c82109f77f807a82336cb.png" },
  { name: "KV-H11 — SAV Zip Hoodie Grey", price: 3200, category: "hoodies", image: "https://i.postimg.cc/HnPGzzHL/file-00000000a1ac81f4bf5326f8b6bba078.png" },
  { name: "KV-H12 — Pony Zip Hoodie Black", price: 3200, category: "hoodies", image: "https://i.postimg.cc/LspFRxyR/1791201005923.jpg" },
  { name: "KV-H13 — Gothic Zip Hoodie Grey", price: 3900, category: "hoodies", image: "https://i.postimg.cc/Kj4dQwY3/1791201009919.jpg" },
  { name: "KV-S03 — Gothic Script Full Set Black", price: 6900, category: "ensemble", image: "https://i.postimg.cc/tCFYzMVZ/IMG-20261222-WA0006.jpg" },
  { name: "KV-S04 — Gothic Script Full Set Grey", price: 6900, category: "ensemble", image: "https://i.postimg.cc/J7fsZL0X/IMG-20261222-WA0005.jpg" },
  { name: "KV-S05 — Street Script Full Set Black", price: 6900, category: "ensemble", image: "https://i.postimg.cc/SjbbsVyV/IMG-20261222-WA0008.jpg" },
  { name: "KV-S06 — Street Script Full Set Grey", price: 6900, category: "ensemble", image: "https://i.postimg.cc/Kz42sRqD/IMG-20261222-WA0007.jpg" },
  { name: "KV-P08 — Grey OCS Baggy Pants", price: 3900, category: "pants", image: "https://i.postimg.cc/FshwzfvM/Save-Clip-App-958103954-18092269745532556-2101135892085765960-n.jpg" },
];
