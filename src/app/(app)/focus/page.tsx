import { redirect } from "next/navigation";
import { and, desc, eq, isNull, or } from "drizzle-orm";
import { FocusWorkspace } from "@/components/focus/FocusWorkspace";
import type {
  FocusCategoryDto,
  FocusSessionDto,
  FocusTaskOption,
} from "@/lib/focus-shared";
import { db } from "@/db";
import { focusCategories, focusSessions, tasks } from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";

export default async function FocusPage({
  searchParams,
}: {
  searchParams: Promise<{ taskId?: string }>;
}) {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/api/auth/logout");
  }

  const { taskId } = await searchParams;

  const [catRows, taskRows, sessionRows] = await Promise.all([
    db
      .select()
      .from(focusCategories)
      .where(
        or(
          isNull(focusCategories.userId),
          eq(focusCategories.userId, user.id)
        )
      ),
    db
      .select({ id: tasks.id, title: tasks.title })
      .from(tasks)
      .where(and(eq(tasks.userId, user.id), eq(tasks.status, "todo")))
      .orderBy(desc(tasks.createdAt)),
    db
      .select()
      .from(focusSessions)
      .where(eq(focusSessions.userId, user.id))
      .orderBy(desc(focusSessions.startedAt))
      .limit(15),
  ]);

  const initialCategories: FocusCategoryDto[] = catRows;
  const todoTasks: FocusTaskOption[] = taskRows;
  const initialSessions: FocusSessionDto[] = sessionRows.map((s) => ({
    id: s.id,
    categoryId: s.categoryId,
    taskId: s.taskId,
    durationMinutes: s.durationMinutes,
    breakMinutes: s.breakMinutes,
    startedAt: s.startedAt.toISOString(),
    status: s.status,
    localDate: s.localDate,
  }));

  return (
    <FocusWorkspace
      initialCategories={initialCategories}
      todoTasks={todoTasks}
      initialSessions={initialSessions}
      preselectedTaskId={taskId ?? null}
    />
  );
}
