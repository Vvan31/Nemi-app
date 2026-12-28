import { Platform } from "react-native";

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
  caloriesBurnedToday: number; // kcal (TotalCaloriesBurned / Active+Basal)
  latestWeightKg: number | null;
  sleepLastNight: SleepSummary | null;
  workoutsToday: WorkoutSummary[];
}

// --- Lazy-loaded native modules (prevents crashes across platforms/web) ---
const getAndroidHC = () => {
  if (Platform.OS !== "android") return null;
  try {
    return require("react-native-health-connect") as typeof import("react-native-health-connect");
  } catch {
    return null;
  }
};

const getAppleHealth = () => {
  if (Platform.OS !== "ios") return null;
  try {
    const mod = require("@kingstinct/react-native-healthkit");
    return mod.default ?? mod;
  } catch {
    return null;
  }
};

const getTodayBounds = () => {
  const start = new Date();
  start.setHours(0, 0, 0, 0);
  const end = new Date();
  return { start, end };
};

const getTodayRange = () => {
  const { start, end } = getTodayBounds();
  return {
    operator: "between" as const,
    startTime: start.toISOString(),
    endTime: end.toISOString(),
  };
};

// Helper: initialize SDK and request all read permissions once
export async function ensureHealthConnectReady(): Promise<boolean> {
  if (Platform.OS === "android") {
    const hc = getAndroidHC();
    if (!hc) return false;

    const status = await hc.getSdkStatus();
    if (status !== hc.SdkAvailabilityStatus.SDK_AVAILABLE) {
      console.warn("Health Connect is not available on this device");
      return false;
    }

    const isInitialized = await hc.initialize();
    if (!isInitialized) return false;

    await hc.requestPermission([
      { accessType: "read", recordType: "Steps" },
      { accessType: "read", recordType: "ExerciseSession" },
      { accessType: "read", recordType: "TotalCaloriesBurned" },
      { accessType: "read", recordType: "Weight" },
      { accessType: "read", recordType: "SleepSession" },
    ]);

    return true;
  }

  if (Platform.OS === "ios") {
    const AppleHealthKit = getAppleHealth();
    if (!AppleHealthKit) return false;

    const permissions = {
      permissions: {
        read: [
          AppleHealthKit.Constants.Permissions.StepCount,
          AppleHealthKit.Constants.Permissions.ActiveEnergyBurned,
          AppleHealthKit.Constants.Permissions.BasalEnergyBurned,
          AppleHealthKit.Constants.Permissions.Weight,
          AppleHealthKit.Constants.Permissions.SleepAnalysis,
          AppleHealthKit.Constants.Permissions.Workout,
        ],
        write: [],
      },
    };

    return new Promise((resolve) => {
      AppleHealthKit.initHealthKit(permissions, (err: string) => {
        if (err) {
          console.warn("Apple HealthKit init error:", err);
          resolve(false);
          return;
        }
        resolve(true);
      });
    });
  }

  return false;
}

// 1. Today's steps
export async function getTodaySteps(): Promise<number> {
  if (Platform.OS === "android") {
    const hc = getAndroidHC();
    if (!hc) return 0;

    const result = await hc.aggregateRecord({
      recordType: "Steps",
      timeRangeFilter: getTodayRange(),
    });
    return result.COUNT_TOTAL ?? 0;
  }

  if (Platform.OS === "ios") {
    const AppleHealthKit = getAppleHealth();
    if (!AppleHealthKit) return 0;

    const { start, end } = getTodayBounds();
    return new Promise((resolve) => {
      AppleHealthKit.getStepCount(
        {
          date: end.toISOString(),
          startDate: start.toISOString(),
          endDate: end.toISOString(),
          includeManuallyAdded: true,
        },
        (err: string, results: { value?: number }) => {
          if (err || typeof results?.value !== "number") {
            resolve(0);
            return;
          }
          resolve(Math.round(results.value));
        },
      );
    });
  }

  return 0;
}

// 2. Workout sessions (pass custom start/end if you want weekly gym hours)
export async function getWorkoutSessions(
  startDate?: Date,
  endDate?: Date,
): Promise<WorkoutSummary[]> {
  const { start: defaultStart, end: defaultEnd } = getTodayBounds();
  const start = startDate ?? defaultStart;
  const end = endDate ?? defaultEnd;

  if (Platform.OS === "android") {
    const hc = getAndroidHC();
    if (!hc) return [];

    const result = await hc.readRecords("ExerciseSession", {
      timeRangeFilter: {
        operator: "between",
        startTime: start.toISOString(),
        endTime: end.toISOString(),
      },
    });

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

  if (Platform.OS === "ios") {
    const AppleHealthKit = getAppleHealth();
    if (!AppleHealthKit) return [];

    return new Promise((resolve) => {
      AppleHealthKit.getSamples(
        {
          type: "Workout",
          startDate: start.toISOString(),
          endDate: end.toISOString(),
        },
        (err: string, results: any[]) => {
          if (err || !Array.isArray(results)) {
            resolve([]);
            return;
          }
          resolve(
            results.map((rec, idx) => {
              const startTime = rec.start || start.toISOString();
              const endTime = rec.end || startTime;
              const startMs = new Date(startTime).getTime();
              const endMs = new Date(endTime).getTime();
              return {
                id: rec.id || `${startTime}-${idx}`,
                exerciseType: typeof rec.activityId === "number" ? rec.activityId : 0,
                title: rec.activityName,
                startTime,
                endTime,
                durationMinutes: Math.max(0, Math.round((endMs - startMs) / 60000)),
              };
            }),
          );
        },
      );
    });
  }

  return [];
}

// 3. Total calories burned today (kcal)
export async function getTodayCaloriesBurned(): Promise<number> {
  if (Platform.OS === "android") {
    const hc = getAndroidHC();
    if (!hc) return 0;

    const result = await hc.readRecords("TotalCaloriesBurned", {
      timeRangeFilter: getTodayRange(),
    });
    const totalKcal = result.records.reduce(
      (sum, rec) => sum + (rec.energy?.inKilocalories || 0),
      0,
    );
    return Math.round(totalKcal);
  }

  if (Platform.OS === "ios") {
    const AppleHealthKit = getAppleHealth();
    if (!AppleHealthKit) return 0;

    const { start, end } = getTodayBounds();
    const options = {
      startDate: start.toISOString(),
      endDate: end.toISOString(),
    };

    const readSum = (fnName: "getActiveEnergyBurned" | "getBasalEnergyBurned") =>
      new Promise<number>((resolve) => {
        AppleHealthKit[fnName](options, (err: string, results: { value?: number }[]) => {
          if (err || !Array.isArray(results)) {
            resolve(0);
            return;
          }
          resolve(results.reduce((sum, item) => sum + (item.value || 0), 0));
        });
      });

    const [active, basal] = await Promise.all([
      readSum("getActiveEnergyBurned"),
      readSum("getBasalEnergyBurned"),
    ]);
    return Math.round(active + basal);
  }

  return 0;
}

// 4. Latest recorded weight (searches last 90 days)
export async function getLatestWeightKg(): Promise<number | null> {
  const start = new Date();
  start.setDate(start.getDate() - 90);
  const end = new Date();

  if (Platform.OS === "android") {
    const hc = getAndroidHC();
    if (!hc) return null;

    const result = await hc.readRecords("Weight", {
      timeRangeFilter: {
        operator: "between",
        startTime: start.toISOString(),
        endTime: end.toISOString(),
      },
    });

    if (result.records.length === 0) return null;

    const sorted = [...result.records].sort(
      (a, b) => new Date(b.time).getTime() - new Date(a.time).getTime(),
    );
    const kg = sorted[0].weight?.inKilograms;
    return typeof kg === "number" ? Math.round(kg * 10) / 10 : null;
  }

  if (Platform.OS === "ios") {
    const AppleHealthKit = getAppleHealth();
    if (!AppleHealthKit) return null;

    return new Promise((resolve) => {
      AppleHealthKit.getLatestWeight(
        { unit: "gram" },
        (err: string, result: { value?: number }) => {
          if (err || typeof result?.value !== "number") {
            resolve(null);
            return;
          }
          const kg = result.value / 1000;
          resolve(Math.round(kg * 10) / 10);
        },
      );
    });
  }

  return null;
}

// 5. Most recent sleep session (searches last 24 hours)
export async function getLastNightSleep(): Promise<SleepSummary | null> {
  const start = new Date();
  start.setHours(start.getHours() - 24);
  const end = new Date();

  if (Platform.OS === "android") {
    const hc = getAndroidHC();
    if (!hc) return null;

    const result = await hc.readRecords("SleepSession", {
      timeRangeFilter: {
        operator: "between",
        startTime: start.toISOString(),
        endTime: end.toISOString(),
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

  if (Platform.OS === "ios") {
    const AppleHealthKit = getAppleHealth();
    if (!AppleHealthKit) return null;

    return new Promise((resolve) => {
      AppleHealthKit.getSleepSamples(
        {
          startDate: start.toISOString(),
          endDate: end.toISOString(),
        },
        (err: string, results: any[]) => {
          if (err || !Array.isArray(results) || results.length === 0) {
            resolve(null);
            return;
          }

          const sorted = [...results].sort(
            (a, b) => new Date(b.endDate).getTime() - new Date(a.endDate).getTime(),
          );
          const latest = sorted[0];
          const durationMs =
            new Date(latest.endDate).getTime() -
            new Date(latest.startDate).getTime();

          resolve({
            totalHours: Math.round((durationMs / (1000 * 60 * 60)) * 10) / 10,
            startTime: latest.startDate,
            endTime: latest.endDate,
          });
        },
      );
    });
  }

  return null;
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