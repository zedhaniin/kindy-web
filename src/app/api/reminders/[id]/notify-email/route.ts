import { and, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { db } from "@/db";
import { reminders } from "@/db/schema";
import { getSession } from "@/lib/auth";
import { sendGentleReminderEmail } from "@/lib/mail";

export async function POST(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const { id } = await context.params;
    const [reminder] = await db
      .select()
      .from(reminders)
      .where(and(eq(reminders.id, id), eq(reminders.userId, session.userId)))
      .limit(1);

    if (!reminder) {
      return NextResponse.json(
        { message: "Pengingat tidak ditemukan." },
        { status: 404 }
      );
    }

    const dueLabel = new Intl.DateTimeFormat("id-ID", {
      timeZone: "Asia/Jakarta",
      dateStyle: "full",
      timeStyle: "short",
    }).format(new Date(reminder.dueAt));

    const result = await sendGentleReminderEmail({
      to: session.email,
      name: session.name,
      title: reminder.title,
      description: reminder.description,
      dueLabel,
    });

    if (!result.delivered) {
      return NextResponse.json(
        { message: "SMTP belum terkonfigurasi." },
        { status: 400 }
      );
    }

    return NextResponse.json({
      message: `Pengingat lembut dikirim ke ${session.email} 📬`,
    });
  } catch (err) {
    console.error("Send reminder email error:", err);
    return NextResponse.json(
      { message: "Gagal mengirim email pengingat." },
      { status: 500 }
    );
  }
}
