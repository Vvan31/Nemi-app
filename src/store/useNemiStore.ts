import { syncChallengeCheckin } from "@/services/challenges";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { PrimaryGoal, SubGoal, SubGoalFrequency } from "../types/goals";

const makeId = () => `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

export const getTodayKey = () => {
  const d = new Date();
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

export const getCurrentMonthPrefix = () => getTodayKey().slice(0, 7); // 'YYYY-MM'
export const getCurrentYearPrefix = () => getTodayKey().slice(0, 4); // 'YYYY'

// Calcula automáticamente la meta (target) según frecuencia y rango de fechas
export const calculateAutoTarget = (
  frequency: SubGoalFrequency,
  startDateStr: string,
  endDateStr: string,
  daysOfWeek: number[] = [],
): number => {
  const start = new Date(`${startDateStr}T00:00:00`);
  const end = new Date(`${endDateStr}T00:00:00`);
  if (isNaN(start.getTime()) || isNaN(end.getTime()) || end < start) return 1;

  if (frequency === "daily") {
    const diffMs = end.getTime() - start.getTime();
    return Math.floor(diffMs / (1000 * 60 * 60 * 24)) + 1;
  }

  if (frequency === "monthly") {
    const months =
      (end.getFullYear() - start.getFullYear()) * 12 +
      (end.getMonth() - start.getMonth()) +
      1;
    return Math.max(1, months);
  }
  if (frequency === "yearly") {
    return Math.max(1, end.getFullYear() - start.getFullYear() + 1);
  }

  // Semanal: cuenta exactamente cuántos días elegidos (ej. L, X, V) caen en el rango
  const activeDays = daysOfWeek.length > 0 ? daysOfWeek : [start.getDay()];
  let count = 0;
  const cursor = new Date(start);
  while (cursor <= end) {
    if (activeDays.includes(cursor.getDay())) count++;
    cursor.setDate(cursor.getDate() + 1);
  }
  return Math.max(1, count);
};

// Decide si una submeta debe aparecer hoy y si ya está hecha
export const getSubGoalTodayStatus = (s: SubGoal) => {
  const todayKey = getTodayKey();
  const todayDayIndex = new Date().getDay();
  const currentMonth = getCurrentMonthPrefix();
  const dates = s.completedDates || [];

  if (s.frequency === "daily") {
    return {
      showToday: true,
      doneToday: dates.includes(todayKey),
    };
  }

  if (s.frequency === "weekly") {
    return {
      showToday: (s.daysOfWeek || []).includes(todayDayIndex),
      doneToday: dates.includes(todayKey),
    };
  }
  if (s.frequency === "yearly") {
    const currentYear = getCurrentYearPrefix();
    const doneThisYear = dates.some((d) => d.startsWith(currentYear));
    return {
      showToday: true,
      doneToday: doneThisYear,
    };
  }

  // Mensual: siempre aparece hasta que se marque en el mes actual (como un to-do)
  const doneThisMonth = dates.some((d) => d.startsWith(currentMonth));
  return {
    showToday: true,
    doneToday: doneThisMonth,
  };
};

interface NemiState {
  stepsToday: number;
  stepsTarget: number;
  addSteps: (amount: number) => void;
  setStepsTarget: (target: number) => void;
  setStepsToday: (steps: number) => void;
  goals: PrimaryGoal[];
  addGoal: (title: string, color: string, icon?: string) => void;
  updateGoal: (
    id: string,
    data: Partial<Pick<PrimaryGoal, "title" | "color" | "icon">>,
  ) => void;
  deleteGoal: (id: string) => void;

  addSubGoal: (goalId: string, subGoal: Omit<SubGoal, "id">) => void;
  updateSubGoal: (
    goalId: string,
    subGoalId: string,
    data: Partial<Omit<SubGoal, "id">>,
  ) => void;
  deleteSubGoal: (goalId: string, subGoalId: string) => void;
  incrementSubGoal: (
    goalId: string,
    subGoalId: string,
    amount?: number,
  ) => void;
  decrementSubGoal: (
    goalId: string,
    subGoalId: string,
    amount?: number,
  ) => void;
  dailyLogs: Record<string, string[]>;

  toggleSubGoalForToday: (goalId: string, subGoalId: string) => void;
  toggleSubGoalOnDate: (
    goalId: string,
    subGoalId: string,
    dateKey: string,
  ) => void;

  getGoalProgress: (goalId: string) => number;
}

export const useNemiStore = create<NemiState>()(
  persist(
    (set, get) => ({
      goals: [],
      dailyLogs: {},
      stepsToday: 0,
      stepsTarget: 6000,
      addSteps: (amount) =>
        set((state) => ({
          stepsToday: Math.max(0, state.stepsToday + amount),
        })),
      setStepsTarget: (target) => set({ stepsTarget: Math.max(0, target) }),
      setStepsToday: (steps) => set({ stepsToday: Math.max(0, steps) }),

      addGoal: (title, color, icon = "target") =>
        set((state) => ({
          goals: [
            ...state.goals,
            { id: makeId(), title: title.trim(), color, icon, subGoals: [] },
          ],
        })),
      updateGoal: (id, data) =>
        set((state) => ({
          goals: state.goals.map((g) => (g.id === id ? { ...g, ...data } : g)),
        })),
      deleteGoal: (id) =>
        set((state) => ({
          goals: state.goals.filter((g) => g.id !== id),
        })),

      addSubGoal: (goalId, subGoal) =>
        set((state) => ({
          goals: state.goals.map((g) =>
            g.id !== goalId
              ? g
              : {
                  ...g,
                  subGoals: [
                    ...g.subGoals,
                    { ...subGoal, id: makeId(), completedDates: [] },
                  ],
                },
          ),
        })),
      updateSubGoal: (goalId, subGoalId, data) =>
        set((state) => ({
          goals: state.goals.map((g) =>
            g.id !== goalId
              ? g
              : {
                  ...g,
                  subGoals: g.subGoals.map((s) =>
                    s.id === subGoalId ? { ...s, ...data } : s,
                  ),
                },
          ),
        })),
      deleteSubGoal: (goalId, subGoalId) =>
        set((state) => ({
          goals: state.goals.map((g) =>
            g.id !== goalId
              ? g
              : {
                  ...g,
                  subGoals: g.subGoals.filter((s) => s.id !== subGoalId),
                },
          ),
        })),
      incrementSubGoal: (goalId, subGoalId, amount = 1) =>
        set((state) => ({
          goals: state.goals.map((g) =>
            g.id !== goalId
              ? g
              : {
                  ...g,
                  subGoals: g.subGoals.map((s) =>
                    s.id === subGoalId
                      ? {
                          ...s,
                          current: Math.min(s.target, s.current + amount),
                        }
                      : s,
                  ),
                },
          ),
        })),
      decrementSubGoal: (goalId, subGoalId, amount = 1) =>
        set((state) => ({
          goals: state.goals.map((g) =>
            g.id !== goalId
              ? g
              : {
                  ...g,
                  subGoals: g.subGoals.map((s) =>
                    s.id === subGoalId
                      ? { ...s, current: Math.max(0, s.current - amount) }
                      : s,
                  ),
                },
          ),
        })),

    toggleSubGoalOnDate: (goalId, subGoalId, dateKey) => {
        if (!dateKey) return;

        let syncPayload: {
          challengeId: string;
          dateKey: string;
          completed: boolean;
        } | null = null;

        set((state) => {
          const isMonthKey = dateKey.length === 7; // ej. "2026-12"
          const targetDayKey = isMonthKey ? `${dateKey}-01` : dateKey;

          // 1. Actualizar dailyLogs
          const prevLogs = { ...(state.dailyLogs || {}) };
          const prevList = prevLogs[targetDayKey] || [];
          const existsInLog = isMonthKey
            ? Object.keys(prevLogs).some(
                (k) =>
                  k.startsWith(dateKey) && prevLogs[k]?.includes(subGoalId),
              )
            : prevList.includes(subGoalId);

          const isNowDone = !existsInLog;

          if (isMonthKey) {
            if (existsInLog) {
              Object.keys(prevLogs).forEach((k) => {
                if (k.startsWith(dateKey)) {
                  prevLogs[k] = prevLogs[k].filter((id) => id !== subGoalId);
                }
              });
            } else {
              prevLogs[targetDayKey] = [...prevList, subGoalId];
            }
          } else {
            prevLogs[targetDayKey] = existsInLog
              ? prevList.filter((id) => id !== subGoalId)
              : [...prevList, subGoalId];
          }

          // 2. Actualizar completedDates y current en la submeta
          const nextGoals = state.goals.map((g) => {
            if (g.id !== goalId) return g;
            return {
              ...g,
              subGoals: g.subGoals.map((s) => {
                if (s.id !== subGoalId) return s;

                // Si esta submeta está ligada a un reto compartido, preparamos el sync
                if ((s as any).sharedChallengeId) {
                  syncPayload = {
                    challengeId: (s as any).sharedChallengeId,
                    dateKey: targetDayKey,
                    completed: isNowDone,
                  };
                }

                const dates = s.completedDates || [];

                if (isMonthKey || s.frequency === "monthly") {
                  const prefix = dateKey.slice(0, 7);
                  const doneThisMonth = dates.some((d) => d.startsWith(prefix));
                  if (doneThisMonth) {
                    return {
                      ...s,
                      completedDates: dates.filter(
                        (d) => !d.startsWith(prefix),
                      ),
                      current: Math.max(0, s.current - 1),
                    };
                  }
                  return {
                    ...s,
                    completedDates: [...dates, targetDayKey],
                    current: Math.min(s.target, s.current + 1),
                  };
                }

                // Diario o semanal
                const isDone = dates.includes(targetDayKey);
                if (isDone) {
                  return {
                    ...s,
                    completedDates: dates.filter((d) => d !== targetDayKey),
                    current: Math.max(0, s.current - 1),
                  };
                }
                return {
                  ...s,
                  completedDates: [...dates, targetDayKey],
                  current: Math.min(s.target, s.current + 1),
                };
              }),
            };
          });

          return {
            dailyLogs: prevLogs,
            goals: nextGoals,
          };
        });

        // 3. Sincronizar con Supabase en segundo plano si es compartida
        if (syncPayload) {
          syncChallengeCheckin(syncPayload).catch(() => {
            // Silencioso si no hay conexión o sesión activa
          });
        }
      },

      toggleSubGoalForToday: (goalId, subGoalId) => {
        const today = getTodayKey();
        const currentMonth = getCurrentMonthPrefix();
        set((state) => ({
          goals: state.goals.map((g) =>
            g.id !== goalId
              ? g
              : {
                  ...g,
                  subGoals: g.subGoals.map((s) => {
                    if (s.id !== subGoalId) return s;
                    const dates = s.completedDates || [];

                    // Si es mensual, revisa si ya se marcó en el mes actual
                    if (s.frequency === "monthly") {
                      const doneThisMonth = dates.some((d) =>
                        d.startsWith(currentMonth),
                      );
                      if (doneThisMonth) {
                        return {
                          ...s,
                          completedDates: dates.filter(
                            (d) => !d.startsWith(currentMonth),
                          ),
                          current: Math.max(0, s.current - 1),
                        };
                      }
                      return {
                        ...s,
                        completedDates: [...dates, today],
                        current: Math.min(s.target, s.current + 1),
                      };
                    }
                    if (s.frequency === "yearly") {
                      const currentYear = getCurrentYearPrefix();
                      const doneThisYear = dates.some((d) =>
                        d.startsWith(currentYear),
                      );
                      if (doneThisYear) {
                        return {
                          ...s,
                          completedDates: dates.filter(
                            (d) => !d.startsWith(currentYear),
                          ),
                          current: Math.max(0, s.current - 1),
                        };
                      }
                      return {
                        ...s,
                        completedDates: [...dates, today],
                        current: Math.min(s.target, s.current + 1),
                      };
                    }

                    // Diario o semanal
                    const isDoneToday = dates.includes(today);
                    if (isDoneToday) {
                      return {
                        ...s,
                        completedDates: dates.filter((d) => d !== today),
                        current: Math.max(0, s.current - 1),
                      };
                    }
                    return {
                      ...s,
                      completedDates: [...dates, today],
                      current: Math.min(s.target, s.current + 1),
                    };
                  }),
                },
          ),
        }));
      },

      getGoalProgress: (goalId) => {
        const goal = get().goals.find((g) => g.id === goalId);
        if (!goal || goal.subGoals.length === 0) return 0;
        const totalPct = goal.subGoals.reduce((acc, s) => {
          const pct = s.target > 0 ? Math.min(1, s.current / s.target) : 0;
          return acc + pct;
        }, 0);
        return Math.round((totalPct / goal.subGoals.length) * 1000) / 10;
      },
    }),
    {
      name: "nemi-local-storage",
      storage: createJSONStorage(() => AsyncStorage),
    },
  ),
);
