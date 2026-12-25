import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";

const SELLER_NUMBER = process.env.WHATSAPP_SELLER_NUMBER || "213799746956";

/**
 * Sends the order message directly to the seller's WhatsApp using Meta WhatsApp Cloud API.
 * Requires WHATSAPP_ACCESS_TOKEN and WHATSAPP_PHONE_NUMBER_ID environment variables.
 * When not configured, returns mode: "deeplink" so the client opens wa.me with the
 * message pre-filled and the buyer taps Send.
 */
export async function POST(req: NextRequest) {
  try {
    const { orderNumber, message } = (await req.json()) as {
      orderNumber?: string;
      message?: string;
    };

    if (!message?.trim()) {
      return NextResponse.json({ error: "Message is required" }, { status: 400 });
    }

    const token = process.env.WHATSAPP_ACCESS_TOKEN;
    const phoneNumberId = process.env.WHATSAPP_PHONE_NUMBER_ID;

    if (!token || !phoneNumberId) {
      return NextResponse.json({
        sent: false,
        mode: "deeplink",
        whatsappUrl: `https://wa.me/${SELLER_NUMBER}?text=${encodeURIComponent(message)}`,
      });
    }

    const body =
      "🛒 *New Order - KYVRO*" +
      (orderNumber ? ` #${orderNumber}` : "") +
      "\n\n" +
      message.replace(/^🛒 \*New Order - KYVRO\*\n\n/, "");

    const res = await fetch(
      `https://graph.facebook.com/v21.0/${phoneNumberId}/messages`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          messaging_product: "whatsapp",
          recipient_type: "individual",
          to: SELLER_NUMBER,
          type: "text",
          text: { body },
        }),
      }
    );

    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      console.error("WhatsApp Cloud API error", data);
      return NextResponse.json(
        {
          sent: false,
          mode: "deeplink",
          error: "Cloud API failed",
          whatsappUrl: `https://wa.me/${SELLER_NUMBER}?text=${encodeURIComponent(message)}`,
        },
        { status: 200 }
      );
    }

    return NextResponse.json({ sent: true, mode: "cloud", data });
  } catch (e) {
    console.error("notify error", e);
    return NextResponse.json({ sent: false, mode: "deeplink" }, { status: 200 });
  }
}
