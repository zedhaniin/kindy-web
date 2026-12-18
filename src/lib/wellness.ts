export interface WellnessMealsState {
  breakfast: boolean;
  lunch: boolean;
  dinner: boolean;
  snack: boolean;
}

export interface WellnessWorkoutsState {
  stretching: boolean;
  walk: boolean;
  breathing: boolean;
}

export const DEFAULT_MEALS: WellnessMealsState = {
  breakfast: false,
  lunch: false,
  dinner: false,
  snack: false,
};

export const DEFAULT_WORKOUTS: WellnessWorkoutsState = {
  stretching: false,
  walk: false,
  breathing: false,
};

export function parseWellnessJson<T>(raw: string | undefined, fallback: T): T {
  if (!raw) return fallback;
  try {
    return { ...fallback, ...JSON.parse(raw) };
  } catch {
    return fallback;
  }
}
