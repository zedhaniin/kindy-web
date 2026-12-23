import crypto from "node:crypto";
import { and, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/db";
import { authAccounts, users } from "@/db/schema";
import { hashPassword, revokeAllUserSessions } from "@/lib/auth";
import { sendOtpEmail } from "@/lib/email";
import {
  getResendCooldownRemaining,
  issueOtpToken,
  verifyOtpToken,
} from "@/lib/otp";

const requestSchema = z.object({
  action: z.literal("request"),
  email: z.string().trim().toLowerCase().email("Masukkan email yang valid."),
});

const resetSchema = z
  .object({
    action: z.literal("reset"),
    email: z.string().trim().toLowerCase().email("Masukkan email yang valid."),
    code: z
      .string()
      .trim()
      .regex(/^\d{6}$/, "Kode OTP wajib 6 angka."),
    newPassword: z
      .string()
      .min(8, "Password baru minimal 8 karakter.")
      .max(100),
    confirmPassword: z.string(),
  })
  .refine((d) => d.newPassword === d.confirmPassword, {
    message: "Konfirmasi password baru belum cocok.",
    path: ["confirmPassword"],
  });

export async function POST(request: Request) {
  try {
    const raw = await request.json();

    if (raw?.action === "request") {
      const parsed = requestSchema.safeParse(raw);
      if (!parsed.success) {
        return NextResponse.json(
          { message: parsed.error.issues[0]?.message ?? "Email tidak valid." },
          { status: 400 }
        );
      }
      const { email } = parsed.data;

      const cooldown = await getResendCooldownRemaining(
        email,
        "reset_password"
      );
      if (cooldown > 0) {
        return NextResponse.json(
          {
            message: `Kode sudah dikirim. Tunggu ${cooldown} detik lagi untuk kirim ulang.`,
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

      let devMode = false;
      if (user) {
        const { code } = await issueOtpToken(email, "reset_password");
        const delivery = await sendOtpEmail({
          to: email,
          name: user.fullName,
          code,
          purpose: "reset_password",
        });
        devMode = delivery.deliveredVia === "console";
      }

      return NextResponse.json({
        message:
          "Jika email terdaftar, kode reset password 6 digit sudah dikirim.",
        cooldownSeconds: 60,
        devMode,
      });
    }

    const parsedReset = resetSchema.safeParse(raw);
    if (!parsedReset.success) {
      return NextResponse.json(
        {
          message:
            parsedReset.error.issues[0]?.message ?? "Input reset tidak valid.",
        },
        { status: 400 }
      );
    }

    const { email, code, newPassword } = parsedReset.data;
    const verification = await verifyOtpToken(email, "reset_password", code);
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
      .select({ id: users.id })
      .from(users)
      .where(eq(users.email, email))
      .limit(1);

    if (!user) {
      return NextResponse.json(
        { message: "Akun tidak ditemukan." },
        { status: 404 }
      );
    }

    const passwordHash = await hashPassword(newPassword);
    const [cred] = await db
      .select({ id: authAccounts.id })
      .from(authAccounts)
      .where(
        and(
          eq(authAccounts.userId, user.id),
          eq(authAccounts.provider, "credentials")
        )
      )
      .limit(1);

    if (cred) {
      await db
        .update(authAccounts)
        .set({ passwordHash, emailVerifiedAt: new Date() })
        .where(eq(authAccounts.id, cred.id));
    } else {
      // Allows Google-only user to also add a password via reset flow
      await db.insert(authAccounts).values({
        id: crypto.randomUUID(),
        userId: user.id,
        provider: "credentials",
        providerAccountId: email,
        passwordHash,
        emailVerifiedAt: new Date(),
      });
    }

    // Revoke all old sessions for security
    await revokeAllUserSessions(user.id);

    return NextResponse.json({
      message: "Password berhasil diperbarui! Yuk masuk pakai password baru.",
      redirectTo: "/login",
    });
  } catch (err) {
    console.error("Forgot password error:", err);
    return NextResponse.json(
      { message: "Gagal memproses reset password." },
      { status: 500 }
    );
  }
}
