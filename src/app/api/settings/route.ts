import { and, eq, ne } from "drizzle-orm";
import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/db";
import { authAccounts, users } from "@/db/schema";
import {
  getSession,
  hashPassword,
  verifyPassword,
} from "@/lib/auth";
import { sanitizeTimezone } from "@/lib/timezone";

const updateProfileSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, "Nama minimal 2 karakter.")
    .max(100)
    .optional(),
  username: z
    .string()
    .trim()
    .toLowerCase()
    .regex(
      /^[a-z0-9_]{3,40}$/,
      "Username 3–40 karakter, hanya huruf kecil, angka, atau underscore (_)."
    )
    .optional(),
  petNickname: z.string().trim().min(1).max(40).optional(),
  avatarUrl: z.string().trim().max(500).nullable().optional(),
  theme: z.enum(["light", "dark", "system"]).optional(),
  timezone: z.string().optional(),
  dailyWaterTarget: z.number().int().min(1).max(20).optional(),
  hideNotesPreview: z.boolean().optional(),
  hideWalletAmounts: z.boolean().optional(),
});

const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, "Masukkan password saat ini."),
    newPassword: z
      .string()
      .min(8, "Password baru minimal 8 karakter.")
      .max(100),
    confirmPassword: z.string(),
  })
  .refine((d) => d.newPassword === d.confirmPassword, {
    message: "Konfirmasi password baru belum cocok.",
    path: ["confirmPassword"],
  });

export async function PATCH(request: Request) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const raw = await request.json();

    if (raw?.action === "change_password") {
      const parsedPw = changePasswordSchema.safeParse(raw);
      if (!parsedPw.success) {
        return NextResponse.json(
          {
            message:
              parsedPw.error.issues[0]?.message ?? "Input password tidak valid.",
          },
          { status: 400 }
        );
      }

      const [cred] = await db
        .select({ id: authAccounts.id, passwordHash: authAccounts.passwordHash })
        .from(authAccounts)
        .where(
          and(
            eq(authAccounts.userId, session.userId),
            eq(authAccounts.provider, "credentials")
          )
        )
        .limit(1);

      if (!cred?.passwordHash) {
        return NextResponse.json(
          {
            message:
              "Akun ini masuk menggunakan Google tanpa password manual.",
          },
          { status: 400 }
        );
      }

      const ok = await verifyPassword(
        parsedPw.data.currentPassword,
        cred.passwordHash
      );
      if (!ok) {
        return NextResponse.json(
          { message: "Password saat ini belum sesuai." },
          { status: 400 }
        );
      }

      const nextHash = await hashPassword(parsedPw.data.newPassword);
      await db
        .update(authAccounts)
        .set({ passwordHash: nextHash })
        .where(
          and(
            eq(authAccounts.id, cred.id),
            eq(authAccounts.userId, session.userId)
          )
        );

      return NextResponse.json({ message: "Password berhasil diperbarui!" });
    }

    const parsed = updateProfileSchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json(
        {
          message:
            parsed.error.issues[0]?.message ?? "Data pengaturan belum valid.",
        },
        { status: 400 }
      );
    }

    const data = parsed.data;
    const updates: Partial<typeof users.$inferInsert> = {};

    if (data.fullName !== undefined) updates.fullName = data.fullName;
    if (data.petNickname !== undefined) updates.petNickname = data.petNickname;
    if (data.avatarUrl !== undefined) updates.avatarUrl = data.avatarUrl;
    if (data.theme !== undefined) updates.theme = data.theme;
    if (data.timezone !== undefined) {
      updates.timezone = sanitizeTimezone(data.timezone);
    }
    if (data.dailyWaterTarget !== undefined) {
      updates.dailyWaterTarget = data.dailyWaterTarget;
    }
    if (data.hideNotesPreview !== undefined) {
      updates.hideNotesPreview = data.hideNotesPreview;
    }
    if (data.hideWalletAmounts !== undefined) {
      updates.hideWalletAmounts = data.hideWalletAmounts;
    }

    if (data.username !== undefined) {
      const [taken] = await db
        .select({ id: users.id })
        .from(users)
        .where(
          and(
            eq(users.username, data.username),
            ne(users.id, session.userId)
          )
        )
        .limit(1);

      if (taken) {
        return NextResponse.json(
          { message: "Username ini sudah dipakai pengguna lain." },
          { status: 409 }
        );
      }
      updates.username = data.username;
    }

    if (Object.keys(updates).length === 0) {
      return NextResponse.json(
        { message: "Tidak ada perubahan yang dikirim." },
        { status: 400 }
      );
    }

    await db
      .update(users)
      .set(updates)
      .where(eq(users.id, session.userId));

    return NextResponse.json({
      message: "Pengaturan berhasil disimpan!",
      updates,
    });
  } catch (err) {
    console.error("Update settings error:", err);
    return NextResponse.json(
      { message: "Gagal menyimpan pengaturan." },
      { status: 500 }
    );
  }
}
