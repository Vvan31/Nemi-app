import { Footprints, X } from "lucide-react-native";
import { useMemo, useState } from "react";
import {
    Modal,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";
import { useT } from "../i18n";
import { useNemiStore } from "../store/useNemiStore";
import { GitHubGrid, GridDay } from "./GithubGrid";

type StepsMode = "daily" | "monthly";

const fmtSteps = (n: number) => {
  if (n <= 0) return "";
  if (n >= 1_000) return `${(n / 1_000).toFixed(n >= 10_000 ? 0 : 1)}k`;
  return `${Math.round(n)}`;
};

const toDateKey = (d: Date) => {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
};

interface Props {
  visible: boolean;
  onClose: () => void;
}

export function MetasTrendsModal({ visible, onClose }: Props) {
  const store = useNemiStore() as any;
  const goals: any[] = store.goals || [];
  const getGoalProgress = store.getGoalProgress;
  const stepHistory: Record<string, number> = store.stepHistory || {};
  const todaySteps: number = store.todaySteps || 0;
  const dailyLogs: Record<string, string[]> = store.dailyLogs || {};

  const { t, lang } = useT() as { t: any; lang?: string };
  const isEn = lang === "en";

  const [stepsMode, setStepsMode] = useState<StepsMode>("daily");

  const labels = {
    title:
      t.goalsTrendsTitle || (isEn ? "Goals & Steps Trends" : "Trends de Metas"),
    stepsTitle: t.stepsLabel || (isEn ? "Steps" : "Pasos"),
    daily: t.daily || (isEn ? "Day" : "Día"),
    monthly: t.monthly || (isEn ? "Month" : "Mes"),
    total: isEn ? "Total" : "Total",
    avg: isEn ? "Avg" : "Promedio",
    sectionGrids: isEn
      ? "Consistency by goal (12 weeks)"
      : "Constancia por meta (12 semanas)",
    consistencySub: (done: number, sched: number, pct: number) =>
      isEn
        ? `${done}/${sched} days · ${pct}%`
        : `${done}/${sched} días · ${pct}%`,
  };

  // --- Datos de Pasos (Día: últimos 7 | Mes: últimos 6) ---
  const stepsChart = useMemo(() => {
    const todayKey = toDateKey(new Date());
    const mergedSteps: Record<string, number> = {
      ...stepHistory,
      ...(todaySteps > 0 ? { [todayKey]: todaySteps } : {}),
    };

    const locale = isEn ? "en-US" : "es-MX";
    const items: { key: string; label: string; value: number }[] = [];

    if (stepsMode === "daily") {
      for (let i = 6; i >= 0; i--) {
        const d = new Date();
        d.setDate(d.getDate() - i);
        const key = toDateKey(d);
        const label = d
          .toLocaleDateString(locale, { weekday: "short" })
          .slice(0, 2);
        items.push({ key, label, value: mergedSteps[key] || 0 });
      }
    } else {
      const now = new Date();
      for (let i = 5; i >= 0; i--) {
        const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
        const prefix = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
        const label = d
          .toLocaleDateString(locale, { month: "short" })
          .replace(".", "");
        let sum = 0;
        Object.entries(mergedSteps).forEach(([k, v]) => {
          if (k.startsWith(prefix)) sum += v;
        });
        items.push({ key: prefix, label, value: sum });
      }
    }

    const total = items.reduce((acc, it) => acc + it.value, 0);
    const avg = items.length > 0 ? Math.round(total / items.length) : 0;
    const maxVal = Math.max(1, ...items.map((it) => it.value));

    return { items, total, avg, maxVal };
  }, [stepHistory, todaySteps, stepsMode, isEn]);

  // --- Un GitHub Grid independiente por cada meta (últimos 84 días = 12 semanas) ---
  const gridsByGoal = useMemo(() => {
    return goals.map((goal) => {
      const subGoals: any[] = goal.subGoals || [];
      const subGoalIds = new Set(subGoals.map((s) => s.id));
      const days: GridDay[] = [];
      let scheduledCount = 0;
      let doneCount = 0;

      for (let i = 83; i >= 0; i--) {
        const d = new Date();
        d.setDate(d.getDate() - i);
        const dateKey = toDateKey(d);
        const dow = d.getDay();

        const scheduledForDay = subGoals.filter((s: any) => {
          if (s.startDate && dateKey < s.startDate) return false;
          if (s.endDate && dateKey > s.endDate) return false;
          if (s.frequency === "daily") return true;
          if (s.frequency === "weekly" && Array.isArray(s.daysOfWeek)) {
            return s.daysOfWeek.includes(dow);
          }
          return false;
        });

        const scheduled = scheduledForDay.length > 0;
        const completedForGoal = (dailyLogs[dateKey] || []).filter((id) =>
          subGoalIds.has(id),
        ).length;
        const done = completedForGoal > 0;

        if (scheduled) scheduledCount += 1;
        if (done) doneCount += 1;

        let level: 0 | 1 | 2 | 3 | 4 = 0;
        if (done) {
          const ratio =
            scheduledForDay.length > 0
              ? completedForGoal / scheduledForDay.length
              : 1;
          if (ratio >= 0.9) level = 4;
          else if (ratio >= 0.6) level = 3;
          else if (ratio >= 0.3) level = 2;
          else level = 1;
        }

        days.push({ date: dateKey, scheduled, done, level });
      }

      const pct = getGoalProgress ? getGoalProgress(goal.id) : 0;

      return {
        goal,
        days,
        scheduledCount,
        doneCount,
        pct,
      };
    });
  }, [goals, dailyLogs, getGoalProgress]);

  return (
    <Modal visible={visible} transparent animationType="slide">
      <View style={s.backdrop}>
        <View style={s.sheet}>
          <View style={s.handle} />
          <View style={s.header}>
            <Text style={s.title}>{labels.title}</Text>
            <TouchableOpacity style={s.closeBtn} onPress={onClose}>
              <X size={18} color="#0B0B0D" />
            </TouchableOpacity>
          </View>

          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{ gap: 14, paddingBottom: 24 }}
          >
            {/* --- TARJETA DE PASOS (Día / Mes) --- */}
            <View style={s.card}>
              <View style={s.cardTopRow}>
                <View style={s.iconTitle}>
                  <Footprints size={16} color="#0B0B0D" />
                  <Text style={s.cardTitle}>{labels.stepsTitle}</Text>
                </View>

                <View style={s.toggleRow}>
                  <TouchableOpacity
                    onPress={() => setStepsMode("daily")}
                    style={[
                      s.togglePill,
                      stepsMode === "daily" && s.togglePillActive,
                    ]}
                  >
                    <Text
                      style={[
                        s.toggleText,
                        stepsMode === "daily" && s.toggleTextActive,
                      ]}
                    >
                      {labels.daily}
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={() => setStepsMode("monthly")}
                    style={[
                      s.togglePill,
                      stepsMode === "monthly" && s.togglePillActive,
                    ]}
                  >
                    <Text
                      style={[
                        s.toggleText,
                        stepsMode === "monthly" && s.toggleTextActive,
                      ]}
                    >
                      {labels.monthly}
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>

              <View style={s.kpiRow}>
                <Text style={s.kpiText}>
                  {labels.total}:{" "}
                  <Text style={s.kpiBold}>
                    {stepsChart.total.toLocaleString("es-MX")}
                  </Text>
                </Text>
                <Text style={s.kpiText}>
                  {labels.avg}:{" "}
                  <Text style={s.kpiBold}>
                    {stepsChart.avg.toLocaleString("es-MX")}
                  </Text>
                </Text>
              </View>

              <View style={s.barsRow}>
                {stepsChart.items.map((item) => (
                  <View key={item.key} style={s.barCol}>
                    <View style={s.barTrackVertical}>
                      <Text style={s.barVal}>{fmtSteps(item.value)}</Text>
                      <View
                        style={[
                          s.barFill,
                          {
                            height: `${Math.max(item.value > 0 ? 8 : 2, (item.value / stepsChart.maxVal) * 100)}%`,
                          },
                        ]}
                      />
                    </View>
                    <Text style={s.barLabel}>{item.label}</Text>
                  </View>
                ))}
              </View>
            </View>

            {/* --- UN GITHUB GRID POR CADA META --- */}
            {gridsByGoal.length > 0 && (
              <>
                <Text style={s.sectionLabel}>{labels.sectionGrids}</Text>
                {gridsByGoal.map(({ goal, days, doneCount, scheduledCount, pct }) => (
                  <GitHubGrid
                    key={goal.id}
                    title={goal.title}
                    subtitle={labels.consistencySub(doneCount, scheduledCount, pct)}
                    days={days}
                    accentColor={goal.color || "#22C55E"}
                  />
                ))}
              </>
            )}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

const s = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "flex-end",
  },
  sheet: {
    backgroundColor: "#FFFFFF",
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    padding: 20,
    maxHeight: "88%",
  },
  handle: {
    width: 40,
    height: 4,
    borderRadius: 99,
    backgroundColor: "#E5E7EB",
    alignSelf: "center",
    marginBottom: 14,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 14,
  },
  title: { fontSize: 22, fontWeight: "800", color: "#0B0B0D" },
  closeBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: "#F6F6F8",
    alignItems: "center",
    justifyContent: "center",
  },
  sectionLabel: {
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 1,
    color: "#6B7280",
    textTransform: "uppercase",
    marginTop: 4,
  },
  card: {
    backgroundColor: "#F6F6F8",
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: "#ECEEF2",
  },
  cardTopRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  iconTitle: { flexDirection: "row", alignItems: "center", gap: 6 },
  cardTitle: { fontSize: 14, fontWeight: "700", color: "#0B0B0D" },
  toggleRow: {
    flexDirection: "row",
    backgroundColor: "#FFFFFF",
    borderRadius: 999,
    padding: 3,
    borderWidth: 1,
    borderColor: "#ECEEF2",
  },
  togglePill: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  togglePillActive: {
    backgroundColor: "#0B0B0D",
  },
  toggleText: { fontSize: 11, fontWeight: "700", color: "#6B7280" },
  toggleTextActive: { color: "#FFB703" },
  kpiRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 12,
  },
  kpiText: { fontSize: 12, color: "#6B7280" },
  kpiBold: { fontWeight: "800", color: "#0B0B0D" },
  barsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-end",
    height: 116,
    paddingTop: 14,
  },
  barCol: { flex: 1, alignItems: "center" },
  barTrackVertical: {
    flex: 1,
    justifyContent: "flex-end",
    alignItems: "center",
    width: "100%",
  },
  barVal: {
    fontSize: 9,
    fontWeight: "700",
    color: "#4B5563",
    marginBottom: 3,
  },
  barFill: {
    width: 14,
    borderRadius: 5,
    backgroundColor: "#FFB703",
  },
  barLabel: {
    fontSize: 11,
    fontWeight: "600",
    color: "#6B7280",
    marginTop: 6,
    textTransform: "capitalize",
  },
});