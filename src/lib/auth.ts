import bcrypt from "bcryptjs";
import crypto from "node:crypto";
import { and, eq, gt } from "drizzle-orm";
import { cookies } from "next/headers";
import { db, withDbRetry } from "@/db";
import { sessions, users } from "@/db/schema";

export const SESSION_COOKIE_NAME = "kindy_session";

export function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 10);
}

export function verifyPassword(
  password: string,
  hash: string
): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

export function hashSessionToken(token: string): string {
  return crypto.createHash("sha256").update(token).digest("hex");
}

export async function createSession(userId: string, remember = false) {
  const rawToken = crypto.randomBytes(32).toString("hex");
  const tokenHash = hashSessionToken(rawToken);
  const ttlSeconds = remember ? 60 * 60 * 24 * 30 : 60 * 60 * 24 * 7;
  const expiresAt = new Date(Date.now() + ttlSeconds * 1000);

  await db.insert(sessions).values({
    id: crypto.randomUUID(),
    userId,
    tokenHash,
    expiresAt,
  });

  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, rawToken, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: ttlSeconds,
  });

  return rawToken;
}

export async function clearSessionCookie() {
  const cookieStore = await cookies();
  const rawToken = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (rawToken) {
    const tokenHash = hashSessionToken(rawToken);
    await db
      .delete(sessions)
      .where(eq(sessions.tokenHash, tokenHash))
      .catch(() => {});
  }
  cookieStore.delete(SESSION_COOKIE_NAME);
}

export async function revokeAllUserSessions(userId: string) {
  await db.delete(sessions).where(eq(sessions.userId, userId));
}

export async function getSession(): Promise<{
  userId: string;
  sessionId: string;
} | null> {
  const cookieStore = await cookies();
  const rawToken = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!rawToken) return null;

  const tokenHash = hashSessionToken(rawToken);
  const [row] = await withDbRetry(() =>
    db
      .select({
        sessionId: sessions.id,
        userId: sessions.userId,
      })
      .from(sessions)
      .where(
        and(
          eq(sessions.tokenHash, tokenHash),
          gt(sessions.expiresAt, new Date())
        )
      )
      .limit(1)
  );

  return row ?? null;
}

export async function getCurrentUser() {
  const session = await getSession();
  if (!session) return null;

  const [user] = await withDbRetry(() =>
    db
      .select({
        id: users.id,
        username: users.username,
        fullName: users.fullName,
        email: users.email,
        avatarUrl: users.avatarUrl,
        timezone: users.timezone,
        theme: users.theme,
        activePetId: users.activePetId,
        petNickname: users.petNickname,
        hasSeenIntro: users.hasSeenIntro,
        hasSeenTour: users.hasSeenTour,
        dailyWaterTarget: users.dailyWaterTarget,
        hideNotesPreview: users.hideNotesPreview,
        hideWalletAmounts: users.hideWalletAmounts,
        currentStreak: users.currentStreak,
        longestStreak: users.longestStreak,
        streakFreezeRemaining: users.streakFreezeRemaining,
        streakFreezeResetWeek: users.streakFreezeResetWeek,
        petLevel: users.petLevel,
        petXp: users.petXp,
        lastActiveLocalDate: users.lastActiveLocalDate,
        createdAt: users.createdAt,
      })
      .from(users)
      .where(eq(users.id, session.userId))
      .limit(1)
  );

  return user ?? null;
}

export async function generateUniqueUsername(
  fullName: string,
  email: string
): Promise<string> {
  const seed = (fullName || email.split("@")[0] || "kindy")
    .toLowerCase()
    .replace(/[^a-z0-9_]/g, "")
    .slice(0, 22);
  const base = seed.length >= 3 ? seed : `teman_${seed || "kindy"}`;

  const [existing] = await db
    .select({ id: users.id })
    .from(users)
    .where(eq(users.username, base))
    .limit(1);

  if (!existing) return base;

  for (let i = 0; i < 6; i++) {
    const candidate = `${base.slice(0, 28)}_${crypto.randomInt(100, 9999)}`;
    const [clash] = await db
      .select({ id: users.id })
      .from(users)
      .where(eq(users.username, candidate))
      .limit(1);
    if (!clash) return candidate;
  }

  return `${base.slice(0, 20)}_${Date.now().toString(36)}`;
}
