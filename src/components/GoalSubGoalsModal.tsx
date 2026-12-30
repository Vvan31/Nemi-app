import { X } from "lucide-react-native";
import { useMemo } from "react";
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
  goalId: string | null;
  onClose: () => void;
}

export function GoalSubGoalsModal({ visible, goalId, onClose }: Props) {
  const store = useNemiStore() as any;
  const goals: any[] = store.goals || [];
  const dailyLogs: Record<string, string[]> = store.dailyLogs || {};
  const toggleSubGoalOnDate = store.toggleSubGoalOnDate;
  const getGoalProgress = store.getGoalProgress;

  const { lang } = useT() as { lang?: string };
  const isEn = lang === "en";

  const currentYear = new Date().getFullYear();
  const todayKey = toDateKey(new Date());
  const currentMonthKey = todayKey.slice(0, 7);

  const goal = useMemo(
    () => goals.find((g) => g.id === goalId) || null,
    [goals, goalId],
  );

  const subGrids = useMemo(() => {
    if (!goal) return [];
    const dayLabelsRef = isEn ? DAY_SHORT_EN : DAY_SHORT_ES;
    const monthLabelsRef = isEn ? MONTH_SHORT_EN : MONTH_SHORT_ES;

    const subGoals: any[] = (goal.subGoals || []).filter(
      (sg: any) =>
        sg.frequency === "daily" ||
        sg.frequency === "weekly" ||
        sg.frequency === "monthly",
    );

    return subGoals.map((sg: any) => {
      const freq: "daily" | "weekly" | "monthly" = sg.frequency;
      let doneCount = 0;
      let scheduledCount = 0;

      if (freq === "monthly") {
        const months: GridDay[] = monthLabelsRef.map((label, mIdx) => {
          const mKey = `${currentYear}-${String(mIdx + 1).padStart(2, "0")}`;
          const done =
            Object.keys(dailyLogs).some(
              (k) => k.startsWith(mKey) && dailyLogs[k]?.includes(sg.id),
            ) ||
            (sg.completedDates || []).some((d: string) => d.startsWith(mKey));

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
      cursor.setDate(cursor.getDate() - cursor.getDay());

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
  }, [goal, dailyLogs, isEn, currentYear, todayKey, currentMonthKey]);

  if (!goal) return null;

  const totalPct = getGoalProgress ? getGoalProgress(goal.id) : 0;

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <View style={s.backdrop}>
        <View style={s.sheet}>
          <View style={s.handle} />
          <View style={s.header}>
            <View style={{ flex: 1 }}>
              <Text style={s.title} numberOfLines={1}>
                {goal.title}
              </Text>
              <Text style={s.subtitle}>
                {isEn
                  ? `Overall progress: ${totalPct}%`
                  : `Progreso total: ${totalPct}%`}
              </Text>
            </View>
            <TouchableOpacity style={s.closeBtn} onPress={onClose}>
              <X size={18} color="#0B0B0D" />
            </TouchableOpacity>
          </View>

          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{ gap: 12, paddingBottom: 24 }}
          >
            {subGrids.length === 0 ? (
              <Text style={s.emptyText}>
                {isEn
                  ? "No daily, weekly, or monthly sub-goals yet."
                  : "Aún no hay submetas diarias, semanales o mensuales."}
              </Text>
            ) : (
              subGrids.map(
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
                        toggleSubGoalOnDate?.(goal.id, subGoal.id, dateKey)
                      }
                    />
                  );
                },
              )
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
    backgroundColor: "rgba(0,0,0,0.45)",
    justifyContent: "flex-end",
  },
  sheet: {
    backgroundColor: "#F8F9FA",
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 16,
    paddingTop: 10,
    maxHeight: "85%",
  },
  handle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: "#D1D5DB",
    alignSelf: "center",
    marginBottom: 12,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 14,
    gap: 12,
  },
  title: {
    fontSize: 18,
    fontWeight: "800",
    color: "#0B0B0D",
  },
  subtitle: {
    fontSize: 12,
    fontWeight: "600",
    color: "#6B7280",
    marginTop: 2,
  },
  closeBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
  },
  emptyText: {
    textAlign: "center",
    color: "#6B7280",
    fontSize: 13,
    paddingVertical: 24,
  },
});
