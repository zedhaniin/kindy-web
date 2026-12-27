import { sql } from "drizzle-orm";
import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/db";
import { faqFeedback } from "@/db/schema";
import { FAQ_KEYS } from "@/lib/faq-data";

const faqFeedbackSchema = z.object({
  faqKey: z
    .string()
    .trim()
    .refine((val) => FAQ_KEYS.includes(val), {
      message: "Pertanyaan FAQ tidak ditemukan.",
    }),
  helpful: z.boolean(),
});

export async function POST(request: Request) {
  try {
    const raw = await request.json();
    const parsed = faqFeedbackSchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json(
        {
          message:
            parsed.error.issues[0]?.message ?? "Data feedback tidak valid.",
        },
        { status: 400 }
      );
    }

    const { faqKey, helpful } = parsed.data;

    await db
      .insert(faqFeedback)
      .values({
        faqKey,
        helpfulCount: helpful ? 1 : 0,
        notHelpfulCount: helpful ? 0 : 1,
      })
      .onDuplicateKeyUpdate({
        set: helpful
          ? { helpfulCount: sql`${faqFeedback.helpfulCount} + 1` }
          : { notHelpfulCount: sql`${faqFeedback.notHelpfulCount} + 1` },
      });

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.warn("[faq-feedback] Failed to record FAQ vote:", err);
    return NextResponse.json(
      { ok: false, message: "Gagal mencatat feedback FAQ." },
      { status: 500 }
    );
  }
}
