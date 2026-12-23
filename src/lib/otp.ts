import bcrypt from "bcryptjs";
import crypto from "node:crypto";
import { and, desc, eq, isNull } from "drizzle-orm";
import { db } from "@/db";
import { otpTokens, type OtpPurpose } from "@/db/schema";

const OTP_EXPIRY_MINUTES = 10;
const OTP_COOLDOWN_SECONDS = 60;
const OTP_MAX_ATTEMPTS = 5;

export async function getResendCooldownRemaining(
  email: string,
  purpose: OtpPurpose
): Promise<number> {
  const [latest] = await db
    .select({
      resendAvailableAt: otpTokens.resendAvailableAt,
      consumedAt: otpTokens.consumedAt,
    })
    .from(otpTokens)
    .where(and(eq(otpTokens.email, email), eq(otpTokens.purpose, purpose)))
    .orderBy(desc(otpTokens.createdAt))
    .limit(1);

  if (!latest || latest.consumedAt) return 0;
  const diffMs = latest.resendAvailableAt.getTime() - Date.now();
  return diffMs > 0 ? Math.ceil(diffMs / 1000) : 0;
}

export async function issueOtpToken(email: string, purpose: OtpPurpose) {
  const now = new Date();
  const code = String(crypto.randomInt(100000, 1000000));
  const codeHash = await bcrypt.hash(code, 8);
  const expiresAt = new Date(now.getTime() + OTP_EXPIRY_MINUTES * 60 * 1000);
  const resendAvailableAt = new Date(
    now.getTime() + OTP_COOLDOWN_SECONDS * 1000
  );

  // Invalidate older active codes for this email & purpose
  await db
    .update(otpTokens)
    .set({ consumedAt: now })
    .where(
      and(
        eq(otpTokens.email, email),
        eq(otpTokens.purpose, purpose),
        isNull(otpTokens.consumedAt)
      )
    );

  await db.insert(otpTokens).values({
    id: crypto.randomUUID(),
    email,
    purpose,
    codeHash,
    attempts: 0,
    expiresAt,
    resendAvailableAt,
  });

  return { code, expiresAt, cooldownSeconds: OTP_COOLDOWN_SECONDS };
}

export type VerifyOtpResult =
  | { ok: true }
  | {
      ok: false;
      reason: "not_found" | "expired" | "locked" | "mismatch";
      attemptsRemaining?: number;
      message: string;
    };

export async function verifyOtpToken(
  email: string,
  purpose: OtpPurpose,
  code: string
): Promise<VerifyOtpResult> {
  const [latest] = await db
    .select()
    .from(otpTokens)
    .where(
      and(
        eq(otpTokens.email, email),
        eq(otpTokens.purpose, purpose),
        isNull(otpTokens.consumedAt)
      )
    )
    .orderBy(desc(otpTokens.createdAt))
    .limit(1);

  if (!latest) {
    return {
      ok: false,
      reason: "not_found",
      message: "Kode OTP belum ada atau sudah terpakai. Yuk kirim ulang kodenya.",
    };
  }

  const now = new Date();
  if (latest.expiresAt.getTime() <= now.getTime()) {
    await db
      .update(otpTokens)
      .set({ consumedAt: now })
      .where(eq(otpTokens.id, latest.id));
    return {
      ok: false,
      reason: "expired",
      message: "Kode OTP sudah kadaluarsa (lebih dari 10 menit). Kirim ulang ya.",
    };
  }

  if (latest.attempts >= OTP_MAX_ATTEMPTS) {
    await db
      .update(otpTokens)
      .set({ consumedAt: now })
      .where(eq(otpTokens.id, latest.id));
    return {
      ok: false,
      reason: "locked",
      message:
        "Sudah 5 kali salah memasukkan kode. Demi keamanan, silakan klik Kirim Ulang OTP.",
    };
  }

  const matched = await bcrypt.compare(code.trim(), latest.codeHash);
  if (!matched) {
    const nextAttempts = latest.attempts + 1;
    const isNowLocked = nextAttempts >= OTP_MAX_ATTEMPTS;

    await db
      .update(otpTokens)
      .set({
        attempts: nextAttempts,
        ...(isNowLocked ? { consumedAt: now } : {}),
      })
      .where(eq(otpTokens.id, latest.id));

    if (isNowLocked) {
      return {
        ok: false,
        reason: "locked",
        attemptsRemaining: 0,
        message:
          "Kode dikunci karena 5 kali salah. Silakan kirim ulang kode OTP baru.",
      };
    }

    return {
      ok: false,
      reason: "mismatch",
      attemptsRemaining: OTP_MAX_ATTEMPTS - nextAttempts,
      message: `Kode OTP kurang tepat. Sisa percobaan: ${OTP_MAX_ATTEMPTS - nextAttempts} kali.`,
    };
  }

  await db
    .update(otpTokens)
    .set({ consumedAt: now })
    .where(eq(otpTokens.id, latest.id));

  return { ok: true };
}
