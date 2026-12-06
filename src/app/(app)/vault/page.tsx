import { redirect } from "next/navigation";
import { asc, desc, eq } from "drizzle-orm";
import {
  VaultWorkspace,
  type VaultDocumentItem,
  type VaultFolderItem,
} from "@/components/vault/VaultWorkspace";
import { db } from "@/db";
import { documents, folders } from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";

export default async function VaultPage() {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login");
  }

  const [folderRows, docRows] = await Promise.all([
    db
      .select()
      .from(folders)
      .where(eq(folders.userId, user.id))
      .orderBy(asc(folders.name)),
    db
      .select()
      .from(documents)
      .where(eq(documents.userId, user.id))
      .orderBy(desc(documents.createdAt)),
  ]);

  const initialFolders: VaultFolderItem[] = folderRows.map((f) => ({
    id: f.id,
    parentId: f.parentId,
    name: f.name,
    color: f.color,
  }));

  const initialDocuments: VaultDocumentItem[] = docRows.map((d) => ({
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
    <VaultWorkspace
      initialFolders={initialFolders}
      initialDocuments={initialDocuments}
    />
  );
}
