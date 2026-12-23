export function sanitizeTimezone(tz?: string | null): string {
  if (!tz) return "Asia/Jakarta";
  try {
    Intl.DateTimeFormat("en-US", { timeZone: tz });
    return tz;
  } catch {
    return "Asia/Jakarta";
  }
}

export function getLocalDateKey(
  timezone = "Asia/Jakarta",
  date = new Date()
): string {
  const safeTz = sanitizeTimezone(timezone);
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: safeTz,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);
}

export function getLocalHour(
  timezone = "Asia/Jakarta",
  date = new Date()
): number {
  const safeTz = sanitizeTimezone(timezone);
  const raw = new Intl.DateTimeFormat("en-US", {
    timeZone: safeTz,
    hour: "2-digit",
    hour12: false,
  }).format(date);
  const num = Number(raw);
  return Number.isFinite(num) ? num % 24 : 12;
}

export function getGreetingByHour(hour: number): string {
  if (hour >= 4 && hour <= 10) return "Selamat Pagi";
  if (hour >= 11 && hour <= 14) return "Selamat Siang";
  if (hour >= 15 && hour <= 17) return "Selamat Sore";
  return "Selamat Malam";
}

export function getLocalGreeting(timezone = "Asia/Jakarta"): string {
  return getGreetingByHour(getLocalHour(timezone));
}

export function shiftLocalDateKey(dateKey: string, deltaDays: number): string {
  const [y, m, d] = dateKey.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + deltaDays));
  return dt.toISOString().slice(0, 10);
}

export function getIsoWeekKey(
  timezone = "Asia/Jakarta",
  date = new Date()
): string {
  const dateKey = getLocalDateKey(timezone, date);
  const [y, m, d] = dateKey.split("-").map(Number);
  const utc = new Date(Date.UTC(y, m - 1, d));
  const dayNum = utc.getUTCDay() || 7;
  utc.setUTCDate(utc.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(utc.getUTCFullYear(), 0, 1));
  const weekNo = Math.ceil(((utc.getTime() - yearStart.getTime()) / 86400000 + 1) / 7);
  return `${utc.getUTCFullYear()}-W${String(weekNo).padStart(2, "0")}`;
}

export function getDiffInDays(fromDateKey: string, toDateKey: string): number {
  const [fy, fm, fd] = fromDateKey.split("-").map(Number);
  const [ty, tm, td] = toDateKey.split("-").map(Number);
  const fromMs = Date.UTC(fy, fm - 1, fd);
  const toMs = Date.UTC(ty, tm - 1, td);
  return Math.round((toMs - fromMs) / 86400000);
}

export function getLocalHm(
  timezone = "Asia/Jakarta",
  date = new Date()
): string {
  const safeTz = sanitizeTimezone(timezone);
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: safeTz,
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(date);
}
