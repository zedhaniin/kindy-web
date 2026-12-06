import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { db } from "@/db";
import { users } from "@/db/schema";
import { setSessionCookie, signSessionToken } from "@/lib/auth";
import { verifyAndConsumeOtp } from "@/lib/otp";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const email = String(body.email ?? "").trim().toLowerCase();
    const code = String(body.code ?? "").trim();

    if (!email || !code) {
      return NextResponse.json(
        { message: "Email dan kode OTP wajib diisi." },
        { status: 400 }
      );
    }

    const result = await verifyAndConsumeOtp({
      email,
      purpose: "verify_email",
      code,
    });

    if (!result.ok || !result.userId) {
      return NextResponse.json(
        { message: result.reason ?? "Kode OTP tidak valid." },
        { status: 400 }
      );
    }

    await db
      .update(users)
      .set({ isVerified: true })
      .where(eq(users.id, result.userId));

    const [user] = await db
      .select()
      .from(users)
      .where(eq(users.id, result.userId))
      .limit(1);

    if (!user) {
      return NextResponse.json(
        { message: "Akun tidak ditemukan." },
        { status: 404 }
      );
    }

    const token = await signSessionToken({
      userId: user.id,
      email: user.email,
      name: user.name,
    });
    await setSessionCookie(token, false);

    return NextResponse.json({
      message: "Email berhasil diverifikasi! Selamat datang di Kindy ✨",
      redirectTo: user.hasCompletedOnboarding ? "/dashboard" : "/onboarding",
    });
  } catch (err) {
    console.error("Verify OTP error:", err);
    return NextResponse.json(
      { message: "Gagal memverifikasi OTP. Coba lagi sebentar ya." },
      { status: 500 }
    );
  }
}
