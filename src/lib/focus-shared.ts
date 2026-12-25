export interface FocusCategoryDto {
  id: string;
  userId: string | null;
  name: string;
  iconName: string;
  colorToken: string;
}

export interface FocusTaskOption {
  id: string;
  title: string;
}

export interface FocusSessionDto {
  id: string;
  categoryId: string | null;
  taskId: string | null;
  durationMinutes: number;
  breakMinutes: number;
  startedAt: string;
  status: "completed" | "cancelled";
  localDate: string;
}

export const PRESET_DURATIONS = [5, 10, 15, 25, 30, 45, 60] as const;

export function formatFocusClock(ms: number): string {
  const totalSec = Math.max(0, Math.ceil(ms / 1000));
  const mins = Math.floor(totalSec / 60);
  const secs = totalSec % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}
