import { redirect } from "next/navigation";
import { asc, desc, eq } from "drizzle-orm";
import {
  NotesWorkspace,
  type NoteDocumentItem,
  type NoteFolderItem,
  type NoteStickyItem,
} from "@/components/notes/NotesWorkspace";
import { db } from "@/db";
import { documents, folders, ideas } from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";

export default async function NotesPage() {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login");
  }

  const [folderRows, noteRows, docRows] = await Promise.all([
    db
      .select()
      .from(folders)
      .where(eq(folders.userId, user.id))
      .orderBy(asc(folders.name)),
    db
      .select()
      .from(ideas)
      .where(eq(ideas.userId, user.id))
      .orderBy(desc(ideas.isPinned), desc(ideas.createdAt)),
    db
      .select()
      .from(documents)
      .where(eq(documents.userId, user.id))
      .orderBy(desc(documents.createdAt)),
  ]);

  const initialFolders: NoteFolderItem[] = folderRows.map((f) => ({
    id: f.id,
    parentId: f.parentId,
    name: f.name,
    color: f.color,
  }));

  const initialNotes: NoteStickyItem[] = noteRows.map((n) => ({
    id: n.id,
    folderId: n.folderId,
    content: n.content,
    category: n.category,
    color: n.color,
    isPinned: n.isPinned,
    isArchived: n.isArchived,
    createdAt: n.createdAt.toISOString(),
  }));

  const initialDocuments: NoteDocumentItem[] = docRows.map((d) => ({
    id: d.id,
    folderId: d.folderId,
    name: d.name,
    fileType: d.fileType,
    cloudinaryUrl: d.cloudinaryUrl,
    format: d.format,
    bytes: d.bytes,
    createdAt: d.createdAt.toISOString(),
  }));

  return (
    <NotesWorkspace
      initialFolders={initialFolders}
      initialNotes={initialNotes}
      initialDocuments={initialDocuments}
    />
  );
}
