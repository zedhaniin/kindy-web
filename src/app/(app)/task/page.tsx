import { redirect } from "next/navigation";
import { desc, eq } from "drizzle-orm";
import { TaskWorkspace, type TaskDto } from "@/components/task/TaskWorkspace";
import { db } from "@/db";
import { tasks } from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";
import { getLocalDateKey } from "@/lib/timezone";

export default async function TaskPage() {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/api/auth/logout");
  }

  const todayLocal = getLocalDateKey(user.timezone);
  const rows = await db
    .select()
    .from(tasks)
    .where(eq(tasks.userId, user.id))
    .orderBy(tasks.status, tasks.dueDate, desc(tasks.createdAt));

  const initialTasks: TaskDto[] = rows.map((r) => ({
    id: r.id,
    title: r.title,
    description: r.description,
    priority: r.priority,
    status: r.status,
    dueDate: r.dueDate,
    dueTime: r.dueTime,
    completedAt: r.completedAt ? r.completedAt.toISOString() : null,
    createdAt: r.createdAt.toISOString(),
  }));

  return <TaskWorkspace initialTasks={initialTasks} todayLocal={todayLocal} />;
}
