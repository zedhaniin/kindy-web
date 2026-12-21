export const XP_PER_LEVEL = 50;
export const PET_FEED_COST = 30;
export const PET_FEED_XP = 35;

export function getPetProgress(xp: number) {
  const safeXp = Math.max(0, xp);
  const level = Math.floor(safeXp / XP_PER_LEVEL) + 1;
  const currentLevelXp = safeXp % XP_PER_LEVEL;
  const percent = Math.round((currentLevelXp / XP_PER_LEVEL) * 100);

  let stageLabel = "Sahabat Mini";
  if (level >= 10) stageLabel = "Sahabat Bintang";
  else if (level >= 6) stageLabel = "Sahabat Hangat";
  else if (level >= 3) stageLabel = "Teman Ceria";

  return {
    level,
    stageLabel,
    currentLevelXp,
    nextLevelXp: XP_PER_LEVEL,
    percent,
    totalXp: safeXp,
  };
}

export function getPetVisualState(
  petLastFedAt: Date | string | null,
  jakartaHour: number,
  nowMs = Date.now()
): "happy" | "hungry" | "sleepy" {
  if (jakartaHour >= 22 || jakartaHour < 5) {
    return "sleepy";
  }
  if (petLastFedAt) {
    const fedMs = new Date(petLastFedAt).getTime();
    const hoursSinceFed = (nowMs - fedMs) / (1000 * 60 * 60);
    if (hoursSinceFed < 18) {
      return "happy";
    }
  }
  return "hungry";
}
