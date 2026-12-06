import { redirect } from "next/navigation";
import { desc, eq } from "drizzle-orm";
import { IdeasWorkspace, type IdeaItem } from "@/components/ideas/IdeasWorkspace";
import { db } from "@/db";
import { ideas } from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";

export default async function IdeasPage() {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login");
  }

  const rows = await db
    .select()
    .from(ideas)
    .where(eq(ideas.userId, user.id))
    .orderBy(desc(ideas.isPinned), desc(ideas.createdAt));

  const initialIdeas: IdeaItem[] = rows.map((row) => ({
    id: row.id,
    content: row.content,
    category: row.category,
    color: row.color,
    isPinned: row.isPinned,
    isArchived: row.isArchived,
    createdAt: row.createdAt.toISOString(),
  }));

  return <IdeasWorkspace initialIdeas={initialIdeas} />;
}
