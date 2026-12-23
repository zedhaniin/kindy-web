import { and, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/db";
import { authAccounts, users } from "@/db/schema";
import { createSession, verifyPassword } from "@/lib/auth";
import { sendOtpEmail } from "@/lib/email";
import { getResendCooldownRemaining, issueOtpToken } from "@/lib/otp";

const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email("Masukkan email yang valid."),
  password: z.string().min(1, "Password tidak boleh kosong."),
  remember: z.boolean().optional().default(false),
});

export async function POST(request: Request) {
  try {
    const raw = await request.json();
    const parsed = loginSchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json(
        { message: parsed.error.issues[0]?.message ?? "Data masuk belum valid." },
        { status: 400 }
      );
    }

    const { email, password, remember } = parsed.data;

    const [user] = await db
      .select({
        id: users.id,
        fullName: users.fullName,
        email: users.email,
        hasSeenIntro: users.hasSeenIntro,
      })
      .from(users)
      .where(eq(users.email, email))
      .limit(1);

    if (!user) {
      return NextResponse.json(
        { message: "Email atau password belum sesuai nih." },
        { status: 401 }
      );
    }

    const accounts = await db
      .select()
      .from(authAccounts)
      .where(eq(authAccounts.userId, user.id));

    const credAccount = accounts.find((a) => a.provider === "credentials");
    const googleAccount = accounts.find((a) => a.provider === "google");

    if (!credAccount?.passwordHash) {
      if (googleAccount) {
        return NextResponse.json(
          {
            message:
              "Akun ini terdaftar lewat Google. Yuk klik tombol 'Lanjut dengan Google' di bawah!",
          },
          { status: 400 }
        );
      }
      return NextResponse.json(
        { message: "Email atau password belum sesuai nih." },
        { status: 401 }
      );
    }

    const valid = await verifyPassword(password, credAccount.passwordHash);
    if (!valid) {
      return NextResponse.json(
        { message: "Email atau password belum sesuai nih." },
        { status: 401 }
      );
    }

    if (!credAccount.emailVerifiedAt) {
      const cooldown = await getResendCooldownRemaining(email, "verify_email");
      if (cooldown === 0) {
        const { code } = await issueOtpToken(email, "verify_email");
        await sendOtpEmail({
          to: email,
          name: user.fullName,
          code,
          purpose: "verify_email",
        });
      }

      return NextResponse.json(
        {
          needsVerification: true,
          email: user.email,
          cooldownSeconds: cooldown || 60,
          message:
            "Akunmu belum diverifikasi. Kami sudah kirimkan kode OTP ke emailmu ya!",
        },
        { status: 403 }
      );
    }

    await db
      .update(authAccounts)
      .set({ emailVerifiedAt: credAccount.emailVerifiedAt ?? new Date() })
      .where(and(eq(authAccounts.id, credAccount.id)));

    await createSession(user.id, remember);

    return NextResponse.json({
      message: "Selamat datang kembali di Kindy!",
      redirectTo: user.hasSeenIntro ? "/home" : "/onboarding",
    });
  } catch (err) {
    console.error("Login error:", err);
    return NextResponse.json(
      { message: "Terjadi kendala saat masuk. Coba lagi ya." },
      { status: 500 }
    );
  }
}
