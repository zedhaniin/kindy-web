import crypto from "node:crypto";
import { eq } from "drizzle-orm";
import { cookies } from "next/headers";
import { NextResponse, type NextRequest } from "next/server";
import { db } from "@/db";
import { googleCalendarConnections, users } from "@/db/schema";
import { getSession } from "@/lib/auth";
import { encryptSecret } from "@/lib/crypto";
import { GCAL_STATE_COOKIE } from "@/app/api/gcal/connect/route";

interface GoogleTokenResponse {
  access_token?: string;
  refresh_token?: string;
  expires_in?: number;
}

interface GoogleEmailInfo {
  email?: string;
}

export async function GET(request: NextRequest) {
  const session = await getSession();
  if (!session) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  const clientId = process.env.GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;

  if (!clientId || !clientSecret) {
    return NextResponse.redirect(
      new URL("/settings?gcal=not_configured", request.url)
    );
  }

  const errorParam = request.nextUrl.searchParams.get("error");
  if (errorParam) {
    return NextResponse.redirect(
      new URL("/settings?gcal=cancelled", request.url)
    );
  }

  const code = request.nextUrl.searchParams.get("code");
  const state = request.nextUrl.searchParams.get("state");
  const cookieStore = await cookies();
  const savedState = cookieStore.get(GCAL_STATE_COOKIE)?.value;
  cookieStore.delete(GCAL_STATE_COOKIE);

  if (
    !code ||
    !state ||
    !savedState ||
    state !== savedState ||
    !state.endsWith(`.${session.userId}`)
  ) {
    return NextResponse.redirect(
      new URL("/settings?gcal=state_invalid", request.url)
    );
  }

  try {
    const redirectUri = `${request.nextUrl.origin}/api/gcal/callback`;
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
        new URL("/settings?gcal=token_failed", request.url)
      );
    }

    const [existing] = await db
      .select()
      .from(googleCalendarConnections)
      .where(eq(googleCalendarConnections.userId, session.userId))
      .limit(1);

    let googleEmail = existing?.googleEmail ?? "";
    try {
      const userRes = await fetch(
        "https://www.googleapis.com/oauth2/v3/userinfo",
        {
          headers: { Authorization: `Bearer ${tokenJson.access_token}` },
        }
      );
      if (userRes.ok) {
        const info = (await userRes.json()) as GoogleEmailInfo;
        if (info.email) {
          googleEmail = info.email.trim().toLowerCase();
        }
      }
    } catch {
      // Fallback below
    }

    if (!googleEmail) {
      const [user] = await db
        .select({ email: users.email })
        .from(users)
        .where(eq(users.id, session.userId))
        .limit(1);
      googleEmail = user?.email ?? "google-calendar@kindy";
    }

    const accessTokenEnc = encryptSecret(tokenJson.access_token);
    const refreshTokenEnc = tokenJson.refresh_token
      ? encryptSecret(tokenJson.refresh_token)
      : existing?.refreshTokenEnc ?? "";
    const tokenExpiresAt = new Date(
      Date.now() + (tokenJson.expires_in ?? 3500) * 1000
    );

    if (existing) {
      await db
        .update(googleCalendarConnections)
        .set({
          googleEmail,
          accessTokenEnc,
          ...(refreshTokenEnc ? { refreshTokenEnc } : {}),
          tokenExpiresAt,
          syncEnabled: true,
        })
        .where(eq(googleCalendarConnections.userId, session.userId));
    } else {
      await db.insert(googleCalendarConnections).values({
        id: crypto.randomUUID(),
        userId: session.userId,
        googleEmail,
        accessTokenEnc,
        refreshTokenEnc,
        tokenExpiresAt,
        calendarId: "primary",
        syncEnabled: true,
      });
    }

    return NextResponse.redirect(
      new URL("/settings?gcal=connected", request.url)
    );
  } catch (err) {
    console.error("Google Calendar callback error:", err);
    return NextResponse.redirect(new URL("/settings?gcal=error", request.url));
  }
}
