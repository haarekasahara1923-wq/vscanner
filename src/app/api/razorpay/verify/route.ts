import { NextResponse } from "next/server";
import crypto from "crypto";
import { db } from "@/db";
import { orders } from "@/db/schema";
import { eq } from "drizzle-orm";
import { Resend } from "resend";
import { z } from "zod";

const resend = new Resend(process.env.RESEND_API_KEY || "re_placeholder_key_for_build");

const verifySchema = z.object({
  razorpay_order_id: z.string(),
  razorpay_payment_id: z.string(),
  razorpay_signature: z.string(),
  db_order_id: z.string().uuid(),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = verifySchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid input" }, { status: 400 });
    }

    const { razorpay_order_id, razorpay_payment_id, razorpay_signature, db_order_id } = parsed.data;

    // Verify Razorpay signature
    const expectedSignature = crypto
      .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET!)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest("hex");

    if (expectedSignature !== razorpay_signature) {
      await db
        .update(orders)
        .set({ status: "failed" })
        .where(eq(orders.id, db_order_id));

      return NextResponse.json({ error: "Payment verification failed" }, { status: 400 });
    }

    // Update order status
    const [order] = await db
      .update(orders)
      .set({ status: "paid", razorpay_payment_id })
      .where(eq(orders.id, db_order_id))
      .returning();

    // Send confirmation email
    if (order) {
      try {
        await resend.emails.send({
          from: process.env.RESEND_FROM_EMAIL || "noreply@vehicleqr.in",
          to: order.buyer_email,
          subject: "✅ VehicleQR Order Confirmed!",
          html: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
              <h1 style="color: #6366f1;">VehicleQR Order Confirmed!</h1>
              <p>Hi <strong>${order.buyer_name}</strong>,</p>
              <p>Your order has been successfully placed!</p>
              <div style="background: #f3f4f6; padding: 16px; border-radius: 8px; margin: 16px 0;">
                <p><strong>Order ID:</strong> ${razorpay_order_id}</p>
                <p><strong>Payment ID:</strong> ${razorpay_payment_id}</p>
                <p><strong>Quantity:</strong> ${order.quantity} QR sticker(s)</p>
                <p><strong>Amount Paid:</strong> ₹${(order.amount_paise / 100).toFixed(2)}</p>
              </div>
              <p>Your QR stickers will be shipped to you shortly. Once you receive them, visit our website to activate each sticker with your vehicle details.</p>
              <p style="color: #6b7280; font-size: 14px;">Thank you for choosing VehicleQR!</p>
            </div>
          `,
        });
      } catch (emailErr) {
        console.error("Email send error:", emailErr);
        // Don't fail the payment verification if email fails
      }
    }

    return NextResponse.json({ success: true, order });
  } catch (error) {
    console.error("Verify payment error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
