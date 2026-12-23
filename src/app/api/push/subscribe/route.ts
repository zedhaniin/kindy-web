import crypto from "node:crypto";
import { and, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/db";
import { pushSubscriptions } from "@/db/schema";
import { getSession } from "@/lib/auth";

const subscribeSchema = z.object({
  endpoint: z.string().url("Endpoint push tidak valid."),
  keys: z.object({
    p256dh: z.string().min(1),
    auth: z.string().min(1),
  }),
});

export async function GET() {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  const publicKey = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY ?? null;
  const privateKey = process.env.VAPID_PRIVATE_KEY ?? null;
  const configured = Boolean(publicKey && privateKey);

  const subs = await db
    .select({ id: pushSubscriptions.id })
    .from(pushSubscriptions)
    .where(eq(pushSubscriptions.userId, session.userId));

  return NextResponse.json({
    configured,
    publicKey,
    subscriptionCount: subs.length,
  });
}

export async function POST(request: Request) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const raw = await request.json();
    const parsed = subscribeSchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json(
        {
          message:
            parsed.error.issues[0]?.message ?? "Subscription tidak valid.",
        },
        { status: 400 }
      );
    }

    const { endpoint, keys } = parsed.data;
    const existing = await db
      .select()
      .from(pushSubscriptions)
      .where(
        and(
          eq(pushSubscriptions.userId, session.userId),
          eq(pushSubscriptions.endpoint, endpoint)
        )
      )
      .limit(1);

    if (existing.length > 0) {
      await db
        .update(pushSubscriptions)
        .set({ p256dh: keys.p256dh, auth: keys.auth })
        .where(eq(pushSubscriptions.id, existing[0].id));
      return NextResponse.json({ ok: true, id: existing[0].id });
    }

    const id = crypto.randomUUID();
    await db.insert(pushSubscriptions).values({
      id,
      userId: session.userId,
      endpoint,
      p256dh: keys.p256dh,
      auth: keys.auth,
    });

    return NextResponse.json({ ok: true, id }, { status: 201 });
  } catch (err) {
    console.error("Push subscribe error:", err);
    return NextResponse.json(
      { message: "Gagal menyimpan langganan notifikasi." },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    let endpoint: string | undefined;
    try {
      const body = (await request.json()) as { endpoint?: string };
      endpoint = body?.endpoint;
    } catch {
      // Optional body
    }

    if (endpoint) {
      await db
        .delete(pushSubscriptions)
        .where(
          and(
            eq(pushSubscriptions.userId, session.userId),
            eq(pushSubscriptions.endpoint, endpoint)
          )
        );
    } else {
      await db
        .delete(pushSubscriptions)
        .where(eq(pushSubscriptions.userId, session.userId));
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("Push unsubscribe error:", err);
    return NextResponse.json(
      { message: "Gagal menonaktifkan notifikasi push." },
      { status: 500 }
    );
  }
}
