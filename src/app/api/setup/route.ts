import { NextResponse } from "next/server";
import { db } from "@/db";
import { admins } from "@/db/schema";
import bcrypt from "bcryptjs";
import { z } from "zod";

export const dynamic = "force-dynamic";

const SETUP_DISABLED_FLAG = process.env.SETUP_DISABLED === "true";

const setupSchema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  password: z.string().min(8),
  setupKey: z.string(),
});

export async function POST(request: Request) {
  if (SETUP_DISABLED_FLAG) {
    return NextResponse.json({ error: "Setup is disabled" }, { status: 403 });
  }

  try {
    // Check if any admin exists
    const existing = await db.select().from(admins).limit(1);
    if (existing.length > 0) {
      return NextResponse.json(
        { error: "Setup already completed. Admin account exists." },
        { status: 403 }
      );
    }

    const body = await request.json();
    const parsed = setupSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid input", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const { name, email, password, setupKey } = parsed.data;

    if (setupKey !== process.env.SETUP_KEY) {
      return NextResponse.json({ error: "Invalid setup key" }, { status: 401 });
    }

    const password_hash = await bcrypt.hash(password, 12);

    const [admin] = await db
      .insert(admins)
      .values({ name, email: email.toLowerCase(), password_hash })
      .returning({ id: admins.id, name: admins.name, email: admins.email });

    return NextResponse.json(
      { success: true, admin },
      { status: 201 }
    );
  } catch (error) {
    console.error("Setup error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function GET() {
  if (SETUP_DISABLED_FLAG) {
    return NextResponse.json({ disabled: true });
  }
  const existing = await db.select({ id: admins.id }).from(admins).limit(1);
  return NextResponse.json({ setupRequired: existing.length === 0 });
}
