import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import {
  calendarEvents,
  googleCalendarConnections,
  users,
} from "@/db/schema";
import { decryptSecret, encryptSecret } from "@/lib/crypto";

interface GoogleRefreshResponse {
  access_token?: string;
  refresh_token?: string;
  expires_in?: number;
}

function addDaysToDateKey(dateKey: string, days: number): string {
  const [y, m, d] = dateKey.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + days));
  return dt.toISOString().slice(0, 10);
}

async function getActiveConnection(userId: string): Promise<{
  accessToken: string;
  calendarId: string;
} | null> {
  const [conn] = await db
    .select()
    .from(googleCalendarConnections)
    .where(eq(googleCalendarConnections.userId, userId))
    .limit(1);

  if (!conn || !conn.syncEnabled) {
    return null;
  }

  let accessToken = decryptSecret(conn.accessTokenEnc);
  const expiresAtMs = conn.tokenExpiresAt.getTime();
  const needsRefresh = expiresAtMs <= Date.now() + 60_000;

  if (needsRefresh) {
    const clientId = process.env.GOOGLE_CLIENT_ID;
    const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
    if (!clientId || !clientSecret || !conn.refreshTokenEnc) {
      return null;
    }

    const refreshToken = decryptSecret(conn.refreshTokenEnc);
    if (!refreshToken) {
      return null;
    }

    const res = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        client_id: clientId,
        client_secret: clientSecret,
        refresh_token: refreshToken,
        grant_type: "refresh_token",
      }),
    });

    if (!res.ok) {
      return null;
    }

    const data = (await res.json()) as GoogleRefreshResponse;
    if (!data.access_token) {
      return null;
    }

    accessToken = data.access_token;
    const nextExpiry = new Date(
      Date.now() + (data.expires_in ?? 3500) * 1000
    );

    await db
      .update(googleCalendarConnections)
      .set({
        accessTokenEnc: encryptSecret(accessToken),
        ...(data.refresh_token
          ? { refreshTokenEnc: encryptSecret(data.refresh_token) }
          : {}),
        tokenExpiresAt: nextExpiry,
      })
      .where(eq(googleCalendarConnections.userId, userId));
  }

  return {
    accessToken,
    calendarId: conn.calendarId || "primary",
  };
}

export async function syncCalendarEventToGoogle(
  userId: string,
  eventId: string
): Promise<{ synced: boolean; googleEventId?: string | null }> {
  try {
    const active = await getActiveConnection(userId);
    if (!active) {
      return { synced: false };
    }

    const [[event], [user]] = await Promise.all([
      db
        .select()
        .from(calendarEvents)
        .where(
          and(
            eq(calendarEvents.id, eventId),
            eq(calendarEvents.userId, userId)
          )
        )
        .limit(1),
      db
        .select({ timezone: users.timezone })
        .from(users)
        .where(eq(users.id, userId))
        .limit(1),
    ]);

    if (!event) {
      return { synced: false };
    }

    const timeZone = user?.timezone ?? "Asia/Jakarta";
    const payload: Record<string, unknown> = {
      summary: event.title,
      description: event.description ?? "",
      ...(event.isAllDay
        ? {
            start: { date: event.localDate },
            end: { date: addDaysToDateKey(event.localDate, 1) },
          }
        : {
            start: {
              dateTime: event.startAt.toISOString().slice(0, 19),
              timeZone,
            },
            end: {
              dateTime: event.endAt.toISOString().slice(0, 19),
              timeZone,
            },
          }),
    };

    if (event.reminderMinutesBefore !== null) {
      payload.reminders = {
        useDefault: false,
        overrides: [
          { method: "popup", minutes: event.reminderMinutesBefore },
        ],
      };
    }

    const calId = encodeURIComponent(active.calendarId);
    const baseUrl = `https://www.googleapis.com/calendar/v3/calendars/${calId}/events`;

    if (event.googleEventId) {
      const patchRes = await fetch(
        `${baseUrl}/${encodeURIComponent(event.googleEventId)}`,
        {
          method: "PATCH",
          headers: {
            Authorization: `Bearer ${active.accessToken}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify(payload),
        }
      );

      if (patchRes.ok) {
        return { synced: true, googleEventId: event.googleEventId };
      }

      if (patchRes.status !== 404 && patchRes.status !== 410) {
        return { synced: false };
      }
    }

    const createRes = await fetch(baseUrl, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${active.accessToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });

    if (!createRes.ok) {
      return { synced: false };
    }

    const created = (await createRes.json()) as { id?: string };
    if (created.id) {
      await db
        .update(calendarEvents)
        .set({ googleEventId: created.id })
        .where(
          and(
            eq(calendarEvents.id, event.id),
            eq(calendarEvents.userId, userId)
          )
        );
      return { synced: true, googleEventId: created.id };
    }

    return { synced: false };
  } catch (err) {
    console.warn("[gcal-sync] Failed to sync event:", err);
    return { synced: false };
  }
}

export async function deleteCalendarEventFromGoogle(
  userId: string,
  googleEventId: string | null | undefined
): Promise<void> {
  if (!googleEventId) {
    return;
  }
  try {
    const active = await getActiveConnection(userId);
    if (!active) {
      return;
    }

    const calId = encodeURIComponent(active.calendarId);
    await fetch(
      `https://www.googleapis.com/calendar/v3/calendars/${calId}/events/${encodeURIComponent(googleEventId)}`,
      {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${active.accessToken}`,
        },
      }
    );
  } catch (err) {
    console.warn("[gcal-sync] Failed to delete Google event:", err);
  }
}
