import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/db";
import { googleCalendarConnections } from "@/db/schema";
import { getSession } from "@/lib/auth";

const patchGcalSchema = z.object({
  syncEnabled: z.boolean(),
});

export async function GET() {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  const configured = Boolean(
    process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET
  );

  const [conn] = await db
    .select({
      googleEmail: googleCalendarConnections.googleEmail,
      calendarId: googleCalendarConnections.calendarId,
      syncEnabled: googleCalendarConnections.syncEnabled,
      updatedAt: googleCalendarConnections.updatedAt,
    })
    .from(googleCalendarConnections)
    .where(eq(googleCalendarConnections.userId, session.userId))
    .limit(1);

  return NextResponse.json({
    configured,
    connected: Boolean(conn),
    connection: conn ?? null,
  });
}

export async function PATCH(request: Request) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  const raw = await request.json();
  const parsed = patchGcalSchema.safeParse(raw);
  if (!parsed.success) {
    return NextResponse.json(
      { message: "Input tidak valid." },
      { status: 400 }
    );
  }

  await db
    .update(googleCalendarConnections)
    .set({ syncEnabled: parsed.data.syncEnabled })
    .where(eq(googleCalendarConnections.userId, session.userId));

  return NextResponse.json({ ok: true, syncEnabled: parsed.data.syncEnabled });
}

export async function DELETE() {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  await db
    .delete(googleCalendarConnections)
    .where(eq(googleCalendarConnections.userId, session.userId));

  return NextResponse.json({ ok: true });
}
