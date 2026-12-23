import crypto from "node:crypto";
import { and, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/db";
import { authAccounts, users } from "@/db/schema";
import { generateUniqueUsername, hashPassword } from "@/lib/auth";
import { sendOtpEmail } from "@/lib/email";
import { getResendCooldownRemaining, issueOtpToken } from "@/lib/otp";
import { sanitizeTimezone } from "@/lib/timezone";

const registerSchema = z
  .object({
    fullName: z
      .string()
      .trim()
      .min(2, "Nama minimal 2 karakter.")
      .max(100, "Nama maksimal 100 karakter."),
    email: z.string().trim().toLowerCase().email("Format email belum valid."),
    password: z
      .string()
      .min(8, "Password minimal 8 karakter biar akunmu aman.")
      .max(100),
    confirmPassword: z.string(),
    timezone: z.string().optional(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Konfirmasi password belum cocok nih.",
    path: ["confirmPassword"],
  });

export async function POST(request: Request) {
  try {
    const raw = await request.json();
    const parsed = registerSchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json(
        {
          message:
            parsed.error.issues[0]?.message ?? "Data pendaftaran belum lengkap.",
        },
        { status: 400 }
      );
    }

    const { fullName, email, password } = parsed.data;
    const timezone = sanitizeTimezone(parsed.data.timezone);

    const [existingUser] = await db
      .select({
        id: users.id,
        fullName: users.fullName,
      })
      .from(users)
      .where(eq(users.email, email))
      .limit(1);

    let targetUserId: string;

    if (existingUser) {
      const accounts = await db
        .select()
        .from(authAccounts)
        .where(eq(authAccounts.userId, existingUser.id));

      const credAccount = accounts.find((a) => a.provider === "credentials");
      const googleAccount = accounts.find((a) => a.provider === "google");

      if (credAccount?.emailVerifiedAt) {
        return NextResponse.json(
          {
            message:
              "Email ini sudah terdaftar dan terverifikasi. Yuk langsung masuk aja!",
          },
          { status: 409 }
        );
      }

      if (googleAccount && !credAccount) {
        return NextResponse.json(
          {
            message:
              "Email ini sudah terhubung dengan Google. Silakan masuk lewat tombol Google ya!",
          },
          { status: 409 }
        );
      }

      const cooldown = await getResendCooldownRemaining(email, "verify_email");
      if (cooldown > 0) {
        return NextResponse.json(
          {
            message: `Kode OTP sudah dikirim baru-baru ini. Tunggu ${cooldown} detik sebelum kirim ulang ya.`,
            cooldownSeconds: cooldown,
          },
          { status: 429 }
        );
      }

      targetUserId = existingUser.id;
      const passwordHash = await hashPassword(password);

      await db
        .update(users)
        .set({ fullName, timezone })
        .where(eq(users.id, targetUserId));

      if (credAccount) {
        await db
          .update(authAccounts)
          .set({ passwordHash })
          .where(
            and(
              eq(authAccounts.id, credAccount.id),
              eq(authAccounts.userId, targetUserId)
            )
          );
      } else {
        await db.insert(authAccounts).values({
          id: crypto.randomUUID(),
          userId: targetUserId,
          provider: "credentials",
          providerAccountId: email,
          passwordHash,
          emailVerifiedAt: null,
        });
      }
    } else {
      targetUserId = crypto.randomUUID();
      const username = await generateUniqueUsername(fullName, email);
      const passwordHash = await hashPassword(password);

      await db.transaction(async (tx) => {
        await tx.insert(users).values({
          id: targetUserId,
          username,
          fullName,
          email,
          timezone,
          theme: "light",
          activePetId: "monster",
          petNickname: "Kindy",
        });

        await tx.insert(authAccounts).values({
          id: crypto.randomUUID(),
          userId: targetUserId,
          provider: "credentials",
          providerAccountId: email,
          passwordHash,
          emailVerifiedAt: null,
        });
      });
    }

    const { code, cooldownSeconds } = await issueOtpToken(
      email,
      "verify_email"
    );
    const delivery = await sendOtpEmail({
      to: email,
      name: fullName,
      code,
      purpose: "verify_email",
    });

    return NextResponse.json({
      message: "Kode OTP 6 digit sudah dikirim ke emailmu!",
      email,
      cooldownSeconds,
      devMode: delivery.deliveredVia === "console",
    });
  } catch (err) {
    console.error("Register error:", err);
    return NextResponse.json(
      { message: "Gagal memproses pendaftaran. Coba lagi sebentar ya." },
      { status: 500 }
    );
  }
}
