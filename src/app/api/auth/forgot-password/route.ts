import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { db } from "@/db";
import { users } from "@/db/schema";
import { hashPassword } from "@/lib/auth";
import { sendOtpEmail } from "@/lib/mail";
import { createOtpForUser, verifyAndConsumeOtp } from "@/lib/otp";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const action = String(body.action ?? "request");
    const email = String(body.email ?? "").trim().toLowerCase();

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json(
        { message: "Masukkan alamat email yang valid ya." },
        { status: 400 }
      );
    }

    if (action === "request") {
      const [user] = await db
        .select()
        .from(users)
        .where(eq(users.email, email))
        .limit(1);

      let devFallback = false;
      if (user) {
        const code = await createOtpForUser({
          userId: user.id,
          email: user.email,
          purpose: "reset_password",
        });
        const mailResult = await sendOtpEmail({
          to: user.email,
          name: user.name,
          code,
          purpose: "reset_password",
        });
        devFallback = mailResult.devFallback;
      }

      return NextResponse.json({
        message: devFallback
          ? "Kode reset dibuat! Cek terminal server (SMTP belum diatur)."
          : "Kalau email terdaftar, kode reset 6 digit sudah dikirim ke inbox kamu.",
        devFallback,
      });
    }

    if (action === "reset") {
      const code = String(body.code ?? "").trim();
      const newPassword = String(body.newPassword ?? "");
      const confirmPassword = String(body.confirmPassword ?? "");

      if (newPassword.length < 8) {
        return NextResponse.json(
          { message: "Password baru minimal 8 karakter ya." },
          { status: 400 }
        );
      }

      if (newPassword !== confirmPassword) {
        return NextResponse.json(
          { message: "Konfirmasi password baru belum cocok." },
          { status: 400 }
        );
      }

      const verified = await verifyAndConsumeOtp({
        email,
        purpose: "reset_password",
        code,
      });

      if (!verified.ok || !verified.userId) {
        return NextResponse.json(
          { message: verified.reason ?? "Kode OTP tidak valid." },
          { status: 400 }
        );
      }

      const passwordHash = await hashPassword(newPassword);
      await db
        .update(users)
        .set({ passwordHash, isVerified: true })
        .where(eq(users.id, verified.userId));

      return NextResponse.json({
        message: "Password berhasil diperbarui! Yuk login lagi.",
        redirectTo: "/login",
      });
    }

    return NextResponse.json({ message: "Aksi tidak dikenal." }, { status: 400 });
  } catch (err) {
    console.error("Forgot password error:", err);
    return NextResponse.json(
      { message: "Terjadi kendala saat reset password." },
      { status: 500 }
    );
  }
}
