import { redirect } from "next/navigation";
import { asc, desc, eq } from "drizzle-orm";
import {
  DiaryWorkspace,
  type DiaryFolderItem,
  type DiaryItem,
} from "@/components/diary/DiaryWorkspace";
import { db } from "@/db";
import { diaries, diaryFolders } from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";
import { normalizePetType } from "@/lib/kindy-theme";

export default async function DiaryPage() {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login");
  }

  const [diaryRows, folderRows] = await Promise.all([
    db
      .select()
      .from(diaries)
      .where(eq(diaries.userId, user.id))
      .orderBy(desc(diaries.createdAt)),
    db
      .select()
      .from(diaryFolders)
      .where(eq(diaryFolders.userId, user.id))
      .orderBy(asc(diaryFolders.name)),
  ]);

  const initialDiaries: DiaryItem[] = diaryRows.map((row) => ({
    id: row.id,
    folderId: row.folderId,
    title: row.title,
    content: row.content,
    moodTag: row.moodTag,
    paperTheme: row.paperTheme,
    isArchived: row.isArchived,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  }));

  const initialFolders: DiaryFolderItem[] = folderRows.map((f) => ({
    id: f.id,
    name: f.name,
    color: f.color,
  }));

  return (
    <DiaryWorkspace
      petType={normalizePetType(user.petType)}
      initialDiaries={initialDiaries}
      initialFolders={initialFolders}
    />
  );
}
