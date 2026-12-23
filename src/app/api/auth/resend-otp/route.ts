import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/db";
import { users } from "@/db/schema";
import { sendOtpEmail } from "@/lib/email";
import { getResendCooldownRemaining, issueOtpToken } from "@/lib/otp";

const resendSchema = z.object({
  email: z.string().trim().toLowerCase().email("Masukkan email yang valid."),
  purpose: z.enum(["verify_email", "reset_password"]).default("verify_email"),
});

export async function POST(request: Request) {
  try {
    const raw = await request.json();
    const parsed = resendSchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json(
        { message: parsed.error.issues[0]?.message ?? "Email tidak valid." },
        { status: 400 }
      );
    }

    const { email, purpose } = parsed.data;
    const cooldown = await getResendCooldownRemaining(email, purpose);
    if (cooldown > 0) {
      return NextResponse.json(
        {
          message: `Tunggu ${cooldown} detik lagi sebelum kirim ulang ya.`,
          cooldownSeconds: cooldown,
        },
        { status: 429 }
      );
    }

    const [user] = await db
      .select({ id: users.id, fullName: users.fullName })
      .from(users)
      .where(eq(users.email, email))
      .limit(1);

    if (!user) {
      return NextResponse.json(
        {
          message:
            "Kalau email terdaftar, kode OTP baru sudah dikirim ke kotak masukmu.",
          cooldownSeconds: 60,
        },
        { status: 200 }
      );
    }

    const { code, cooldownSeconds } = await issueOtpToken(email, purpose);
    const delivery = await sendOtpEmail({
      to: email,
      name: user.fullName,
      code,
      purpose,
    });

    return NextResponse.json({
      message: "Kode OTP baru sudah dikirim ke emailmu!",
      cooldownSeconds,
      devMode: delivery.deliveredVia === "console",
    });
  } catch (err) {
    console.error("Resend OTP error:", err);
    return NextResponse.json(
      { message: "Gagal mengirim ulang kode OTP." },
      { status: 500 }
    );
  }
}
