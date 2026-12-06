import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { db } from "@/db";
import { users } from "@/db/schema";
import {
  setSessionCookie,
  signSessionToken,
  verifyPassword,
} from "@/lib/auth";
import { sendOtpEmail } from "@/lib/mail";
import { createOtpForUser } from "@/lib/otp";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const email = String(body.email ?? "").trim().toLowerCase();
    const password = String(body.password ?? "");
    const remember = Boolean(body.remember);

    if (!email || !password) {
      return NextResponse.json(
        { message: "Email dan password wajib diisi ya." },
        { status: 400 }
      );
    }

    const [user] = await db
      .select()
      .from(users)
      .where(eq(users.email, email))
      .limit(1);

    if (!user) {
      return NextResponse.json(
        { message: "Email atau password salah." },
        { status: 401 }
      );
    }

    const valid = await verifyPassword(password, user.passwordHash);
    if (!valid) {
      return NextResponse.json(
        { message: "Email atau password salah." },
        { status: 401 }
      );
    }

    if (!user.isVerified) {
      const code = await createOtpForUser({
        userId: user.id,
        email: user.email,
        purpose: "verify_email",
      });
      const mailResult = await sendOtpEmail({
        to: user.email,
        name: user.name,
        code,
        purpose: "verify_email",
      });

      return NextResponse.json(
        {
          message: "Akunmu belum diverifikasi. Kami kirimkan kode OTP baru ya!",
          requiresVerification: true,
          redirectTo: `/verify-otp?email=${encodeURIComponent(user.email)}${
            mailResult.devFallback ? "&dev=1" : ""
          }`,
        },
        { status: 403 }
      );
    }

    const token = await signSessionToken(
      { userId: user.id, email: user.email, name: user.name },
      remember
    );
    await setSessionCookie(token, remember);

    return NextResponse.json({
      message: "Berhasil masuk!",
      redirectTo: user.hasCompletedOnboarding ? "/dashboard" : "/onboarding",
    });
  } catch (err) {
    console.error("Login error:", err);
    return NextResponse.json(
      { message: "Gagal memproses login. Coba lagi ya." },
      { status: 500 }
    );
  }
}
