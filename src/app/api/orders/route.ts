import { db } from "@/db";
import { orders, orderItems } from "@/db/schema";
import { desc, eq } from "drizzle-orm";
import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";

type OrderItemInput = {
  productId?: number | null;
  productName: string;
  price: number;
  qty: number;
  size?: string;
  color?: string | null;
};

export async function GET() {
  try {
    const rows = await db.select().from(orders).orderBy(desc(orders.id)).limit(200);
    // attach items
    const withItems = await Promise.all(
      rows.map(async (o) => {
        const items = await db.select().from(orderItems).where(eq(orderItems.orderId, o.id));
        return { ...o, items };
      })
    );
    return NextResponse.json(withItems);
  } catch (e) {
    console.error("orders GET error", e);
    return NextResponse.json([], { status: 200 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      customerName,
      phone,
      wilaya,
      commune,
      address,
      items,
      rawMessage,
      deliveryMode = "home",
      deliveryFee = 0,
    } = body as {
      customerName: string;
      phone: string;
      wilaya: string;
      commune: string;
      address: string;
      items: OrderItemInput[];
      rawMessage?: string;
      deliveryMode?: string;
      deliveryFee?: number;
    };

    if (!customerName?.trim() || !phone?.trim() || !wilaya || !commune || !address?.trim()) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }
    if (!items || items.length === 0) {
      return NextResponse.json({ error: "Cart is empty" }, { status: 400 });
    }

    const itemsTotal = items.reduce((s, i) => s + i.price * i.qty, 0);
    const total = itemsTotal + (Number.isFinite(Number(deliveryFee)) ? Number(deliveryFee) : 0);
    const orderNumber = "KV-" + Math.floor(Math.random() * 90000 + 10000);

    const [created] = await db
      .insert(orders)
      .values({
        orderNumber,
        customerName: customerName.trim(),
        phone: phone.trim(),
        wilaya,
        commune,
        address: address.trim(),
        total,
        deliveryMode,
        deliveryFee,
        status: "new",
        rawMessage: rawMessage ?? null,
      })
      .returning();

    await db.insert(orderItems).values(
      items.map((i) => ({
        orderId: created.id,
        productId: i.productId ?? null,
        productName: i.productName,
        price: i.price,
        qty: i.qty,
        size: i.size ?? "L",
        color: i.color ?? null,
      }))
    );

    return NextResponse.json({ ...created, items }, { status: 201 });
  } catch (e) {
    console.error("orders POST error", e);
    return NextResponse.json({ error: "Failed to create order" }, { status: 500 });
  }
}
