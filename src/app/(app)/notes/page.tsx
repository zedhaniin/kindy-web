import { redirect } from "next/navigation";
import { asc, desc, eq } from "drizzle-orm";
import {
  NotesWorkspace,
  type NoteDto,
  type NoteFolderDto,
} from "@/components/notes/NotesWorkspace";
import { db } from "@/db";
import { noteFolders, notes } from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";

export default async function NotesPage() {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/api/auth/logout");
  }

  const [folderRows, noteRows] = await Promise.all([
    db
      .select()
      .from(noteFolders)
      .where(eq(noteFolders.userId, user.id))
      .orderBy(asc(noteFolders.name)),
    db
      .select()
      .from(notes)
      .where(eq(notes.userId, user.id))
      .orderBy(desc(notes.isPinned), desc(notes.updatedAt)),
  ]);

  const initialFolders: NoteFolderDto[] = folderRows.map((f) => ({
    id: f.id,
    name: f.name,
    colorToken: f.colorToken,
  }));

  const initialNotes: NoteDto[] = noteRows.map((n) => ({
    id: n.id,
    folderId: n.folderId,
    title: n.title,
    content: n.content,
    isPinned: n.isPinned,
    promptUsed: n.promptUsed,
    updatedAt: n.updatedAt.toISOString(),
  }));

  return (
    <NotesWorkspace
      initialFolders={initialFolders}
      initialNotes={initialNotes}
      initialHidePreview={user.hideNotesPreview}
    />
  );
}
