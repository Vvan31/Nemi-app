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
const DAY_SHORT_ES = ["D", "L", "M", "X", "J", "V", "S"];
const DAY_SHORT_EN = ["S", "M", "T", "W", "T", "F", "S"];
const MONTH_SHORT_ES = [
  "Ene",
  "Feb",
  "Mar",
  "Abr",
  "May",
  "Jun",
  "Jul",
  "Ago",
  "Sep",
  "Oct",
  "Nov",
  "Dic",
];
const MONTH_SHORT_EN = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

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

  const toggleSubGoalOnDate = store.toggleSubGoalOnDate;
  const currentYear = new Date().getFullYear();
  const todayKey = toDateKey(new Date());
  const currentMonthKey = todayKey.slice(0, 7); // "YYYY-MM"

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
    const dayLabelsRef = isEn ? DAY_SHORT_EN : DAY_SHORT_ES;
    const monthLabelsRef = isEn ? MONTH_SHORT_EN : MONTH_SHORT_ES;

    return goals
      .map((goal) => {
        const subGoals: any[] = (goal.subGoals || []).filter(
          (sg: any) =>
            sg.frequency === "daily" ||
            sg.frequency === "weekly" ||
            sg.frequency === "monthly",
        );

        const subGrids = subGoals.map((sg: any) => {
          const freq: "daily" | "weekly" | "monthly" = sg.frequency;
          let doneCount = 0;
          let scheduledCount = 0;

          if (freq === "monthly") {
            const months: GridDay[] = monthLabelsRef.map((label, mIdx) => {
              const mKey = `${currentYear}-${String(mIdx + 1).padStart(2, "0")}`;
              // const done = (dailyLogs[mKey] || []).includes(sg.id);
              const done =
                Object.keys(dailyLogs).some(
                  (k) => k.startsWith(mKey) && dailyLogs[k]?.includes(sg.id),
                ) ||
                (sg.completedDates || []).some((d: string) =>
                  d.startsWith(mKey),
                );
              scheduledCount += 1;
              if (done) doneCount += 1;
              return {
                date: mKey,
                label,
                scheduled: true,
                done,
                isToday: mKey === currentMonthKey,
              };
            });

            return {
              subGoal: sg,
              mode: "monthly" as const,
              months,
              rowLabels: [] as string[],
              columns: [] as (GridDay | null)[][],
              doneCount,
              scheduledCount,
            };
          }

          // daily o weekly
          const rowDays: number[] =
            freq === "weekly" &&
            Array.isArray(sg.daysOfWeek) &&
            sg.daysOfWeek.length > 0
              ? [...sg.daysOfWeek].sort((a, b) => a - b)
              : [0, 1, 2, 3, 4, 5, 6];

          const rowLabels = rowDays.map((d) => dayLabelsRef[d]);
          const start = new Date(currentYear, 0, 1);
          const end = new Date(currentYear, 11, 31);
          const cursor = new Date(start);
          cursor.setDate(cursor.getDate() - cursor.getDay()); // alinear al domingo

          const columns: (GridDay | null)[][] = [];

          while (cursor <= end) {
            const weekCol: (GridDay | null)[] = [];

            for (const dow of rowDays) {
              const cellDate = new Date(cursor);
              cellDate.setDate(cursor.getDate() + dow);

              if (cellDate.getFullYear() !== currentYear) {
                weekCol.push(null);
              } else {
                const dateKey = toDateKey(cellDate);
                const inRange =
                  (!sg.startDate || dateKey >= sg.startDate) &&
                  (!sg.endDate || dateKey <= sg.endDate);
                const done = (dailyLogs[dateKey] || []).includes(sg.id);

                if (inRange) scheduledCount += 1;
                if (done) doneCount += 1;

                weekCol.push({
                  date: dateKey,
                  scheduled: inRange,
                  done,
                  isToday: dateKey === todayKey,
                });
              }
            }

            columns.push(weekCol);
            cursor.setDate(cursor.getDate() + 7);
          }

          return {
            subGoal: sg,
            mode: freq,
            months: [] as GridDay[],
            rowLabels,
            columns,
            doneCount,
            scheduledCount,
          };
        });

        return { goal, subGrids };
      })
      .filter((entry) => entry.subGrids.length > 0);
  }, [goals, dailyLogs, isEn, currentYear, todayKey, currentMonthKey]);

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
                <Text style={s.sectionLabel}>
                  {isEn ? "Consistency by sub-goal" : "Constancia por submeta"}
                </Text>

                {gridsByGoal.map(({ goal, subGrids }) => (
                  <View key={goal.id} style={{ gap: 10 }}>
                    <Text
                      style={{
                        fontSize: 14,
                        fontWeight: "700",
                        color: "#0B0B0D",
                        marginTop: 4,
                      }}
                    >
                      {goal.title}
                    </Text>

                    {subGrids.map(
                      ({
                        subGoal,
                        mode,
                        rowLabels,
                        columns,
                        months,
                        doneCount,
                        scheduledCount,
                      }) => {
                        const pct =
                          scheduledCount > 0
                            ? Math.round((doneCount / scheduledCount) * 100)
                            : 0;
                        return (
                          <GitHubGrid
                            key={subGoal.id}
                            title={subGoal.title}
                            subtitle={
                              mode === "monthly"
                                ? `${doneCount}/12 ${isEn ? "months" : "meses"} · ${pct}%`
                                : `${doneCount}/${scheduledCount} ${isEn ? "days" : "días"} · ${pct}%`
                            }
                            mode={mode}
                            rowLabels={rowLabels}
                            columns={columns}
                            months={months}
                            accentColor={goal.color || "#FFB703"}
                            onToggleDate={(dateKey) =>
                              toggleSubGoalOnDate?.(
                                goal.id,
                                subGoal.id,
                                dateKey,
                              )
                            }
                          />
                        );
                      },
                    )}
                  </View>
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
