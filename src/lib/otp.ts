import crypto from "node:crypto";
import { and, desc, eq, gt, isNull } from "drizzle-orm";
import { db } from "@/db";
import { otpCodes } from "@/db/schema";

export type OtpPurpose = "verify_email" | "reset_password" | "login_otp";

const OTP_EXPIRY_MINUTES = 10;

function hashOtpCode(email: string, purpose: OtpPurpose, code: string): string {
  const secret = process.env.JWT_SECRET ?? "kindy-otp-fallback";
  return crypto
    .createHmac("sha256", secret)
    .update(`${email.toLowerCase()}:${purpose}:${code}`)
    .digest("hex");
}

export async function createOtpForUser(params: {
  userId: string;
  email: string;
  purpose: OtpPurpose;
}): Promise<string> {
  const normalizedEmail = params.email.trim().toLowerCase();
  const code = crypto.randomInt(100000, 1000000).toString();
  const codeHash = hashOtpCode(normalizedEmail, params.purpose, code);
  const expiresAt = new Date(Date.now() + OTP_EXPIRY_MINUTES * 60 * 1000);

  // Invalidate any previously active OTPs for this email + purpose
  await db
    .update(otpCodes)
    .set({ consumedAt: new Date() })
    .where(
      and(
        eq(otpCodes.email, normalizedEmail),
        eq(otpCodes.purpose, params.purpose),
        isNull(otpCodes.consumedAt)
      )
    );

  await db.insert(otpCodes).values({
    id: crypto.randomUUID(),
    userId: params.userId,
    email: normalizedEmail,
    codeHash,
    purpose: params.purpose,
    expiresAt,
  });

  return code;
}

export async function verifyAndConsumeOtp(params: {
  email: string;
  purpose: OtpPurpose;
  code: string;
}): Promise<{ ok: boolean; userId?: string; reason?: string }> {
  const normalizedEmail = params.email.trim().toLowerCase();
  const trimmedCode = params.code.trim();

  if (!/^\d{6}$/.test(trimmedCode)) {
    return { ok: false, reason: "Kode OTP harus terdiri dari 6 angka." };
  }

  const [latest] = await db
    .select()
    .from(otpCodes)
    .where(
      and(
        eq(otpCodes.email, normalizedEmail),
        eq(otpCodes.purpose, params.purpose),
        isNull(otpCodes.consumedAt),
        gt(otpCodes.expiresAt, new Date())
      )
    )
    .orderBy(desc(otpCodes.createdAt))
    .limit(1);

  if (!latest) {
    return {
      ok: false,
      reason: "Kode OTP tidak ditemukan atau sudah kedaluwarsa. Minta kode baru ya.",
    };
  }

  const expectedHash = hashOtpCode(normalizedEmail, params.purpose, trimmedCode);
  const actualBuf = Buffer.from(latest.codeHash, "hex");
  const expectedBuf = Buffer.from(expectedHash, "hex");

  if (
    actualBuf.length !== expectedBuf.length ||
    !crypto.timingSafeEqual(actualBuf, expectedBuf)
  ) {
    return { ok: false, reason: "Kode OTP belum cocok. Coba cek lagi ya." };
  }

  await db
    .update(otpCodes)
    .set({ consumedAt: new Date() })
    .where(eq(otpCodes.id, latest.id));

  return { ok: true, userId: latest.userId };
}
