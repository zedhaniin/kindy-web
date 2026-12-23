import crypto from "node:crypto";
import { and, eq } from "drizzle-orm";
import { cookies } from "next/headers";
import { NextResponse, type NextRequest } from "next/server";
import { db } from "@/db";
import { authAccounts, users } from "@/db/schema";
import { createSession, generateUniqueUsername } from "@/lib/auth";
import { GOOGLE_STATE_COOKIE } from "@/app/api/auth/google/route";

interface GoogleTokenResponse {
  access_token?: string;
  error?: string;
}

interface GoogleUserInfo {
  sub?: string;
  email?: string;
  email_verified?: boolean;
  name?: string;
  picture?: string;
}

export async function GET(request: NextRequest) {
  const clientId = process.env.GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;

  if (!clientId || !clientSecret) {
    return NextResponse.redirect(
      new URL("/login?error=google_not_configured", request.url)
    );
  }

  const code = request.nextUrl.searchParams.get("code");
  const state = request.nextUrl.searchParams.get("state");
  const cookieStore = await cookies();
  const savedState = cookieStore.get(GOOGLE_STATE_COOKIE)?.value;
  cookieStore.delete(GOOGLE_STATE_COOKIE);

  if (!code || !state || !savedState || state !== savedState) {
    return NextResponse.redirect(
      new URL("/login?error=google_state_invalid", request.url)
    );
  }

  try {
    const redirectUri = `${request.nextUrl.origin}/api/auth/google/callback`;
    const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        code,
        client_id: clientId,
        client_secret: clientSecret,
        redirect_uri: redirectUri,
        grant_type: "authorization_code",
      }),
    });

    const tokenJson = (await tokenRes.json()) as GoogleTokenResponse;
    if (!tokenRes.ok || !tokenJson.access_token) {
      return NextResponse.redirect(
        new URL("/login?error=google_token_failed", request.url)
      );
    }

    const userRes = await fetch(
      "https://www.googleapis.com/oauth2/v3/userinfo",
      {
        headers: { Authorization: `Bearer ${tokenJson.access_token}` },
      }
    );
    const profile = (await userRes.json()) as GoogleUserInfo;

    if (!userRes.ok || !profile.sub || !profile.email) {
      return NextResponse.redirect(
        new URL("/login?error=google_profile_failed", request.url)
      );
    }

    const email = profile.email.trim().toLowerCase();
    const fullName = (profile.name ?? email.split("@")[0] ?? "Teman Kindy").slice(
      0,
      100
    );

    // 1. Check existing Google auth_account link
    const [existingGoogle] = await db
      .select({
        userId: authAccounts.userId,
      })
      .from(authAccounts)
      .where(
        and(
          eq(authAccounts.provider, "google"),
          eq(authAccounts.providerAccountId, profile.sub)
        )
      )
      .limit(1);

    let targetUserId: string;
    let hasSeenIntro = false;

    if (existingGoogle) {
      targetUserId = existingGoogle.userId;
      const [u] = await db
        .select({ hasSeenIntro: users.hasSeenIntro })
        .from(users)
        .where(eq(users.id, targetUserId))
        .limit(1);
      hasSeenIntro = Boolean(u?.hasSeenIntro);
    } else {
      // 2. Auto account-linking check by verified/existing email
      const [existingByEmail] = await db
        .select({
          id: users.id,
          avatarUrl: users.avatarUrl,
          hasSeenIntro: users.hasSeenIntro,
        })
        .from(users)
        .where(eq(users.email, email))
        .limit(1);

      if (existingByEmail) {
        targetUserId = existingByEmail.id;
        hasSeenIntro = existingByEmail.hasSeenIntro;

        await db.insert(authAccounts).values({
          id: crypto.randomUUID(),
          userId: targetUserId,
          provider: "google",
          providerAccountId: profile.sub,
          passwordHash: null,
          emailVerifiedAt: new Date(),
        });

        if (!existingByEmail.avatarUrl && profile.picture) {
          await db
            .update(users)
            .set({ avatarUrl: profile.picture.slice(0, 500) })
            .where(eq(users.id, targetUserId));
        }
      } else {
        targetUserId = crypto.randomUUID();
        const username = await generateUniqueUsername(fullName, email);

        await db.transaction(async (tx) => {
          await tx.insert(users).values({
            id: targetUserId,
            username,
            fullName,
            email,
            avatarUrl: profile.picture ? profile.picture.slice(0, 500) : null,
            timezone: "Asia/Jakarta",
            theme: "light",
            activePetId: "monster",
            petNickname: "Kindy",
          });

          await tx.insert(authAccounts).values({
            id: crypto.randomUUID(),
            userId: targetUserId,
            provider: "google",
            providerAccountId: profile.sub,
            passwordHash: null,
            emailVerifiedAt: new Date(),
          });
        });
      }
    }

    await createSession(targetUserId, true);

    return NextResponse.redirect(
      new URL(hasSeenIntro ? "/home" : "/onboarding", request.url)
    );
  } catch (err) {
    console.error("Google OAuth callback error:", err);
    return NextResponse.redirect(
      new URL("/login?error=google_callback_failed", request.url)
    );
  }
}
