import crypto from "node:crypto";
import { and, eq, isNull, or } from "drizzle-orm";
import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/db";
import { focusCategories } from "@/db/schema";
import { getSession } from "@/lib/auth";

const createCategorySchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Nama kategori tidak boleh kosong.")
    .max(40, "Nama kategori maksimal 40 karakter."),
  colorToken: z
    .enum([
      "brand-pastel",
      "mood-calm-bg",
      "mood-happy-bg",
      "mood-energized-bg",
      "mood-sad-bg",
    ])
    .default("brand-pastel"),
});

export async function GET() {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  const rows = await db
    .select()
    .from(focusCategories)
    .where(
      or(
        isNull(focusCategories.userId),
        eq(focusCategories.userId, session.userId)
      )
    );

  return NextResponse.json({ categories: rows });
}

export async function POST(request: Request) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const raw = await request.json();
    const parsed = createCategorySchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json(
        {
          message:
            parsed.error.issues[0]?.message ?? "Kategori tidak valid.",
        },
        { status: 400 }
      );
    }

    const id = crypto.randomUUID();
    await db.insert(focusCategories).values({
      id,
      userId: session.userId,
      name: parsed.data.name,
      iconName: "Clock",
      colorToken: parsed.data.colorToken,
    });

    const [created] = await db
      .select()
      .from(focusCategories)
      .where(eq(focusCategories.id, id))
      .limit(1);

    return NextResponse.json({ category: created }, { status: 201 });
  } catch (err) {
    console.error("Create focus category error:", err);
    return NextResponse.json(
      { message: "Gagal membuat kategori fokus." },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  if (!id) {
    return NextResponse.json({ message: "ID wajib diisi." }, { status: 400 });
  }

  const [owned] = await db
    .select({ id: focusCategories.id })
    .from(focusCategories)
    .where(
      and(
        eq(focusCategories.id, id),
        eq(focusCategories.userId, session.userId)
      )
    )
    .limit(1);

  if (!owned) {
    return NextResponse.json(
      { message: "Kategori tidak ditemukan atau milik sistem." },
      { status: 404 }
    );
  }

  await db
    .delete(focusCategories)
    .where(
      and(
        eq(focusCategories.id, id),
        eq(focusCategories.userId, session.userId)
      )
    );

  return NextResponse.json({ ok: true });
}
