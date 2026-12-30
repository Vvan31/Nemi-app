import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

export interface GridDay {
  date: string; // "YYYY-MM-DD" o "YYYY-MM" para mensual
  label?: string; // ej. "Ene", "Feb" para mensual
  scheduled: boolean; // si ese día/mes tocaba
  done: boolean;
  isToday?: boolean;
}

interface GitHubGridProps {
  title: string;
  subtitle?: string;
  mode: "daily" | "weekly" | "monthly";
  /** Para weekly: etiquetas de las filas (ej. ["L", "M", "V"]) */
  rowLabels?: string[];
  /** Para daily / weekly: columnas por semana; cada columna tiene las celdas de esa semana */
  columns?: (GridDay | null)[][];
  /** Para monthly: exactamente 12 elementos */
  months?: GridDay[];
  accentColor?: string;
  onToggleDate: (dateKey: string) => void;
}

export function GitHubGrid({
  title,
  subtitle,
  mode,
  rowLabels = [],
  columns = [],
  months = [],
  accentColor = "#FFB703",
  onToggleDate,
}: GitHubGridProps) {
  const getCellColor = (d: GridDay) => {
    if (d.done) return accentColor;
    if (!d.scheduled) return "#F3F4F6"; // no tocaba
    if (!d.done) return "#EEF2F6"; // tocaba y no está hecho
    return accentColor; // cumplido
  };

  return (
    <View style={gridStyles.card}>
      <View style={gridStyles.header}>
        <Text style={gridStyles.title} numberOfLines={1}>
          {title}
        </Text>
        {subtitle ? <Text style={gridStyles.subtitle}>{subtitle}</Text> : null}
      </View>

      {mode === "monthly" ? (
        <View style={gridStyles.monthlyGrid}>
          {months.map((m) => (
            <TouchableOpacity
              key={m.date}
              activeOpacity={0.7}
              onPress={() => onToggleDate(m.date)}
              style={[
                gridStyles.monthCell,
                {
                  backgroundColor: getCellColor(m),
                  borderColor: m.isToday ? "#0B0B0D" : "transparent",
                  borderWidth: m.isToday ? 1.5 : 0,
                },
              ]}
            >
              <Text
                style={[
                  gridStyles.monthText,
                  { color: m.done ? "#0B0B0D" : "#6B7280" },
                ]}
              >
                {m.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      ) : (
        <View style={gridStyles.gridWrapper}>
          {rowLabels.length > 0 && (
            <View style={gridStyles.dayLabelsCol}>
              {rowLabels.map((lbl, idx) => (
                <Text key={idx} style={gridStyles.dayLabel}>
                  {lbl}
                </Text>
              ))}
            </View>
          )}

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={gridStyles.gridRow}
          >
            {columns.map((week, wIdx) => (
              <View key={wIdx} style={gridStyles.weekCol}>
                {week.map((day, rIdx) => {
                  if (!day) {
                    return (
                      <View
                        key={`empty-${wIdx}-${rIdx}`}
                        style={gridStyles.emptyCell}
                      />
                    );
                  }
                  return (
                    <TouchableOpacity
                      key={day.date}
                      activeOpacity={0.65}
                      hitSlop={{ top: 3, bottom: 3, left: 3, right: 3 }}
                      onPress={() => onToggleDate(day.date)}
                      style={[
                        gridStyles.cell,
                        {
                          backgroundColor: getCellColor(day),
                          borderColor: day.isToday ? "#0B0B0D" : "transparent",
                          borderWidth: day.isToday ? 1.5 : 0,
                        },
                      ]}
                    />
                  );
                })}
              </View>
            ))}
          </ScrollView>
        </View>
      )}
    </View>
  );
}

const CELL = 13;
const GAP = 3;

const gridStyles = StyleSheet.create({
  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 14,
    gap: 10,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 8,
  },
  title: {
    fontSize: 13,
    fontWeight: "700",
    color: "#0B0B0D",
    flex: 1,
  },
  subtitle: {
    fontSize: 11,
    fontWeight: "600",
    color: "#6B7280",
  },
  gridWrapper: {
    flexDirection: "row",
    alignItems: "flex-start",
  },
  dayLabelsCol: {
    marginRight: 6,
    gap: GAP,
  },
  dayLabel: {
    height: CELL,
    lineHeight: CELL,
    fontSize: 9,
    fontWeight: "600",
    color: "#9CA3AF",
    width: 12,
    textAlign: "center",
  },
  gridRow: {
    flexDirection: "row",
    gap: GAP,
    paddingRight: 6,
  },
  weekCol: {
    flexDirection: "column",
    gap: GAP,
  },
  cell: {
    width: CELL,
    height: CELL,
    borderRadius: 3,
  },
  emptyCell: {
    width: CELL,
    height: CELL,
    backgroundColor: "transparent",
  },
  monthlyGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
  },
  monthCell: {
    width: "23%",
    paddingVertical: 8,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  monthText: {
    fontSize: 11,
    fontWeight: "700",
  },
});
