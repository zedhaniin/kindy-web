import { and, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/db";
import { authAccounts, users } from "@/db/schema";
import { createSession } from "@/lib/auth";
import { verifyOtpToken } from "@/lib/otp";

const verifySchema = z.object({
  email: z.string().trim().toLowerCase().email("Format email tidak valid."),
  code: z
    .string()
    .trim()
    .regex(/^\d{6}$/, "Kode OTP wajib 6 angka."),
});

export async function POST(request: Request) {
  try {
    const raw = await request.json();
    const parsed = verifySchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json(
        { message: parsed.error.issues[0]?.message ?? "Kode OTP tidak valid." },
        { status: 400 }
      );
    }

    const { email, code } = parsed.data;
    const verification = await verifyOtpToken(email, "verify_email", code);

    if (!verification.ok) {
      return NextResponse.json(
        {
          message: verification.message,
          reason: verification.reason,
          attemptsRemaining: verification.attemptsRemaining,
        },
        { status: 400 }
      );
    }

    const [user] = await db
      .select({
        id: users.id,
        hasSeenIntro: users.hasSeenIntro,
      })
      .from(users)
      .where(eq(users.email, email))
      .limit(1);

    if (!user) {
      return NextResponse.json(
        { message: "Akun tidak ditemukan." },
        { status: 404 }
      );
    }

    await db
      .update(authAccounts)
      .set({ emailVerifiedAt: new Date() })
      .where(
        and(
          eq(authAccounts.userId, user.id),
          eq(authAccounts.provider, "credentials")
        )
      );

    await createSession(user.id, true);

    return NextResponse.json({
      message: "Email terverifikasi! Selamat datang di Kindy.",
      redirectTo: user.hasSeenIntro ? "/home" : "/onboarding",
    });
  } catch (err) {
    console.error("Verify OTP error:", err);
    return NextResponse.json(
      { message: "Gagal memverifikasi kode OTP." },
      { status: 500 }
    );
  }
}
