import { NextResponse } from "next/server";
import Razorpay from "razorpay";
import { db } from "@/db";
import { orders } from "@/db/schema";
import { z } from "zod";

const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID || "rzp_test_placeholder",
  key_secret: process.env.RAZORPAY_KEY_SECRET || "placeholder_secret",
});

const PRICE_PER_QR_PAISE = 19900; // ₹199 per QR sticker

const orderSchema = z.object({
  buyer_name: z.string().min(2),
  buyer_email: z.string().email(),
  buyer_mobile: z.string().regex(/^[6-9]\d{9}$/, "Invalid mobile number"),
  quantity: z.number().int().min(1).max(100),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = orderSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid input", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const { buyer_name, buyer_email, buyer_mobile, quantity } = parsed.data;
    const amount_paise = quantity * PRICE_PER_QR_PAISE;

    const razorpayOrder = await razorpay.orders.create({
      amount: amount_paise,
      currency: "INR",
      receipt: `rcpt_${Date.now()}`,
      notes: {
        buyer_name,
        buyer_email,
        quantity: quantity.toString(),
      },
    });

    // Save order to DB
    const [order] = await db
      .insert(orders)
      .values({
        buyer_name,
        buyer_email,
        buyer_mobile,
        quantity,
        amount_paise,
        razorpay_order_id: razorpayOrder.id,
        status: "pending",
      })
      .returning();

    return NextResponse.json({
      order_id: razorpayOrder.id,
      amount: amount_paise,
      currency: "INR",
      db_order_id: order.id,
    });
  } catch (error) {
    console.error("Create order error:", error);
    return NextResponse.json({ error: "Failed to create order" }, { status: 500 });
  }
}
