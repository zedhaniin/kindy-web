import { and, desc, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { db } from "@/db";
import { otpCodes, users } from "@/db/schema";
import { sendOtpEmail } from "@/lib/mail";
import { createOtpForUser, type OtpPurpose } from "@/lib/otp";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const email = String(body.email ?? "").trim().toLowerCase();
    const purpose = (body.purpose ?? "verify_email") as OtpPurpose;

    if (!email) {
      return NextResponse.json(
        { message: "Email wajib diisi." },
        { status: 400 }
      );
    }

    const [user] = await db
      .select()
      .from(users)
      .where(eq(users.email, email))
      .limit(1);

    if (!user) {
      return NextResponse.json({
        message: "Kalau email terdaftar, kode baru sedang dikirim.",
      });
    }

    const [latest] = await db
      .select()
      .from(otpCodes)
      .where(
        and(eq(otpCodes.email, email), eq(otpCodes.purpose, purpose))
      )
      .orderBy(desc(otpCodes.createdAt))
      .limit(1);

    if (latest) {
      const elapsedMs = Date.now() - new Date(latest.createdAt).getTime();
      if (elapsedMs < 30_000) {
        const waitSec = Math.ceil((30_000 - elapsedMs) / 1000);
        return NextResponse.json(
          { message: `Tunggu ${waitSec} detik lagi sebelum kirim ulang ya.` },
          { status: 429 }
        );
      }
    }

    const code = await createOtpForUser({
      userId: user.id,
      email: user.email,
      purpose,
    });

    const mailResult = await sendOtpEmail({
      to: user.email,
      name: user.name,
      code,
      purpose,
    });

    return NextResponse.json({
      message: mailResult.devFallback
        ? "Kode baru dibuat! Cek terminal server (SMTP dev fallback)."
        : "Kode OTP baru sudah dikirim ke emailmu!",
      devFallback: mailResult.devFallback,
    });
  } catch (err) {
    console.error("Resend OTP error:", err);
    return NextResponse.json(
      { message: "Gagal mengirim ulang OTP." },
      { status: 500 }
    );
  }
}
