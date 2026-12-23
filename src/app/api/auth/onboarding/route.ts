import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { db } from "@/db";
import { users } from "@/db/schema";
import { getSession } from "@/lib/auth";

export async function POST() {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    await db
      .update(users)
      .set({ hasSeenIntro: true })
      .where(eq(users.id, session.userId));

    return NextResponse.json({
      message: "Onboarding selesai!",
      redirectTo: "/home",
    });
  } catch (err) {
    console.error("Onboarding complete error:", err);
    return NextResponse.json(
      { message: "Gagal menyimpan status onboarding." },
      { status: 500 }
    );
  }
}
