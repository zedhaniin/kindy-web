import { and, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { db } from "@/db";
import { documents } from "@/db/schema";
import { getSession } from "@/lib/auth";
import { deleteCloudinaryAsset } from "@/lib/cloudinary";

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const { id } = await context.params;
    const [doc] = await db
      .select()
      .from(documents)
      .where(and(eq(documents.id, id), eq(documents.userId, session.userId)))
      .limit(1);

    if (!doc) {
      return NextResponse.json(
        { message: "Dokumen tidak ditemukan." },
        { status: 404 }
      );
    }

    try {
      await deleteCloudinaryAsset(doc.cloudinaryPublicId, doc.resourceType);
    } catch (cloudErr) {
      console.warn("Cloudinary delete warning:", cloudErr);
    }

    await db
      .delete(documents)
      .where(and(eq(documents.id, id), eq(documents.userId, session.userId)));

    return NextResponse.json({ deleted: true });
  } catch (err) {
    console.error("Delete document error:", err);
    return NextResponse.json(
      { message: "Gagal menghapus dokumen." },
      { status: 500 }
    );
  }
}
