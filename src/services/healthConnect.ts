import {
    getSdkStatus,
    initialize,
    readRecords,
    requestPermission,
    SdkAvailabilityStatus,
} from "react-native-health-connect";

export interface WorkoutSummary {
  id: string;
  exerciseType: number;
  title?: string;
  startTime: string;
  endTime: string;
  durationMinutes: number;
}

export interface SleepSummary {
  totalHours: number;
  startTime: string;
  endTime: string;
}

export interface HealthSnapshot {
  stepsToday: number;
  caloriesBurnedToday: number; // kcal (TotalCaloriesBurned)
  latestWeightKg: number | null;
  sleepLastNight: SleepSummary | null;
  workoutsToday: WorkoutSummary[];
}

// Helper: initialize SDK and request all read permissions once
export async function ensureHealthConnectReady(): Promise<boolean> {
  const status = await getSdkStatus();
  if (status !== SdkAvailabilityStatus.SDK_AVAILABLE) {
    console.warn("Health Connect is not available on this device");
    return false;
  }

  const isInitialized = await initialize();
  if (!isInitialized) return false;

  await requestPermission([
    { accessType: "read", recordType: "Steps" },
    { accessType: "read", recordType: "ExerciseSession" },
    { accessType: "read", recordType: "TotalCaloriesBurned" },
    { accessType: "read", recordType: "Weight" },
    { accessType: "read", recordType: "SleepSession" },
  ]);

  return true;
}

const getTodayRange = () => {
  const start = new Date();
  start.setHours(0, 0, 0, 0);
  const end = new Date();
  return {
    operator: "between" as const,
    startTime: start.toISOString(),
    endTime: end.toISOString(),
  };
};

// 1. Today's steps
export async function getTodaySteps(): Promise<number> {
  const result = await readRecords("Steps", {
    timeRangeFilter: getTodayRange(),
  });
  return result.records.reduce((sum, rec) => sum + rec.count, 0);
}

// 2. Workout sessions (pass custom start/end if you want weekly gym hours)
export async function getWorkoutSessions(
  startDate?: Date,
  endDate?: Date,
): Promise<WorkoutSummary[]> {
  const timeRangeFilter =
    startDate && endDate
      ? {
          operator: "between" as const,
          startTime: startDate.toISOString(),
          endTime: endDate.toISOString(),
        }
      : getTodayRange();

  const result = await readRecords("ExerciseSession", { timeRangeFilter });

  return result.records.map((rec) => {
    const startMs = new Date(rec.startTime).getTime();
    const endMs = new Date(rec.endTime).getTime();
    return {
      id: rec.metadata?.id || `${rec.startTime}-${rec.exerciseType}`,
      exerciseType: rec.exerciseType,
      title: rec.title,
      startTime: rec.startTime,
      endTime: rec.endTime,
      durationMinutes: Math.max(0, Math.round((endMs - startMs) / 60000)),
    };
  });
}

// 3. Total calories burned today (kcal)
export async function getTodayCaloriesBurned(): Promise<number> {
  const result = await readRecords("TotalCaloriesBurned", {
    timeRangeFilter: getTodayRange(),
  });
  const totalKcal = result.records.reduce(
    (sum, rec) => sum + (rec.energy?.inKilocalories || 0),
    0,
  );
  return Math.round(totalKcal);
}

// 4. Latest recorded weight (searches last 90 days)
export async function getLatestWeightKg(): Promise<number | null> {
  const start = new Date();
  start.setDate(start.getDate() - 90);

  const result = await readRecords("Weight", {
    timeRangeFilter: {
      operator: "between",
      startTime: start.toISOString(),
      endTime: new Date().toISOString(),
    },
  });

  if (result.records.length === 0) return null;

  const sorted = [...result.records].sort(
    (a, b) => new Date(b.time).getTime() - new Date(a.time).getTime(),
  );
  const kg = sorted[0].weight?.inKilograms;
  return typeof kg === "number" ? Math.round(kg * 10) / 10 : null;
}

// 5. Most recent sleep session (searches last 24 hours)
export async function getLastNightSleep(): Promise<SleepSummary | null> {
  const start = new Date();
  start.setHours(start.getHours() - 24);

  const result = await readRecords("SleepSession", {
    timeRangeFilter: {
      operator: "between",
      startTime: start.toISOString(),
      endTime: new Date().toISOString(),
    },
  });

  if (result.records.length === 0) return null;

  const sorted = [...result.records].sort(
    (a, b) => new Date(b.endTime).getTime() - new Date(a.endTime).getTime(),
  );
  const latest = sorted[0];
  const durationMs =
    new Date(latest.endTime).getTime() - new Date(latest.startTime).getTime();

  return {
    totalHours: Math.round((durationMs / (1000 * 60 * 60)) * 10) / 10,
    startTime: latest.startTime,
    endTime: latest.endTime,
  };
}

// Convenience: fetch everything at once for your Home / Dashboard screen
export async function getHealthSnapshot(): Promise<HealthSnapshot | null> {
  const ready = await ensureHealthConnectReady();
  if (!ready) return null;

  const [
    stepsToday,
    caloriesBurnedToday,
    latestWeightKg,
    sleepLastNight,
    workoutsToday,
  ] = await Promise.all([
    getTodaySteps(),
    getTodayCaloriesBurned(),
    getLatestWeightKg(),
    getLastNightSleep(),
    getWorkoutSessions(),
  ]);

  return {
    stepsToday,
    caloriesBurnedToday,
    latestWeightKg,
    sleepLastNight,
    workoutsToday,
  };
}
