import { redirect } from "next/navigation";
import { desc, eq } from "drizzle-orm";
import {
  DiaryWorkspace,
  type DiaryItem,
} from "@/components/diary/DiaryWorkspace";
import { db } from "@/db";
import { diaries } from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";

export default async function DiaryPage() {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login");
  }

  const rows = await db
    .select()
    .from(diaries)
    .where(eq(diaries.userId, user.id))
    .orderBy(desc(diaries.createdAt));

  const initialDiaries: DiaryItem[] = rows.map((row) => ({
    id: row.id,
    title: row.title,
    content: row.content,
    moodTag: row.moodTag,
    paperTheme: row.paperTheme,
    isArchived: row.isArchived,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  }));

  return <DiaryWorkspace initialDiaries={initialDiaries} />;
}
