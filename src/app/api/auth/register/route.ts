import crypto from "node:crypto";
import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { db } from "@/db";
import { users, type AccentColor } from "@/db/schema";
import { hashPassword } from "@/lib/auth";
import { sendOtpEmail } from "@/lib/mail";
import { createOtpForUser } from "@/lib/otp";

const AVATAR_COLORS: AccentColor[] = [
  "purple",
  "sunny",
  "mint",
  "pink",
  "sky",
  "lilac",
];

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const name = String(body.name ?? "").trim();
    const email = String(body.email ?? "").trim().toLowerCase();
    const password = String(body.password ?? "");
    const passwordConfirmation = String(body.passwordConfirmation ?? "");

    if (name.length < 2) {
      return NextResponse.json(
        { message: "Nama panggilan minimal 2 karakter ya." },
        { status: 400 }
      );
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json(
        { message: "Format email belum valid nih." },
        { status: 400 }
      );
    }

    if (password.length < 8) {
      return NextResponse.json(
        { message: "Password minimal 8 karakter ya." },
        { status: 400 }
      );
    }

    if (password !== passwordConfirmation) {
      return NextResponse.json(
        { message: "Konfirmasi password tidak cocok." },
        { status: 400 }
      );
    }

    const [existing] = await db
      .select()
      .from(users)
      .where(eq(users.email, email))
      .limit(1);

    if (existing && existing.isVerified) {
      return NextResponse.json(
        { message: "Email ini sudah terdaftar. Coba masuk aja yuk!" },
        { status: 409 }
      );
    }

    const passwordHash = await hashPassword(password);
    let userId: string;

    if (existing) {
      userId = existing.id;
      await db
        .update(users)
        .set({ name, passwordHash })
        .where(eq(users.id, existing.id));
    } else {
      userId = crypto.randomUUID();
      const avatarColor =
        AVATAR_COLORS[crypto.randomInt(0, AVATAR_COLORS.length)];
      await db.insert(users).values({
        id: userId,
        name,
        email,
        passwordHash,
        isVerified: false,
        avatarColor,
      });
    }

    const code = await createOtpForUser({
      userId,
      email,
      purpose: "verify_email",
    });

    const mailResult = await sendOtpEmail({
      to: email,
      name,
      code,
      purpose: "verify_email",
    });

    return NextResponse.json(
      {
        message: mailResult.devFallback
          ? "Akun dibuat! SMTP belum diatur — cek kode OTP di terminal server ya."
          : "Kode OTP verifikasi sudah dikirim ke emailmu!",
        redirectTo: `/verify-otp?email=${encodeURIComponent(email)}${
          mailResult.devFallback ? "&dev=1" : ""
        }`,
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("Register error:", err);
    return NextResponse.json(
      { message: "Terjadi kendala saat mendaftar. Coba lagi sebentar ya." },
      { status: 500 }
    );
  }
}
