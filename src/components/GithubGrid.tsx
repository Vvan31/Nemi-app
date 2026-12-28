import { StyleSheet, Text, View } from "react-native";

export interface GridDay {
  date: string; // "YYYY-MM-DD"
  level: 0 | 1 | 2 | 3 | 4; // 0 = vacío/no tocaba, 1-4 = intensidad
  scheduled: boolean; // si ese día debía cumplirse algún hábito/meta
  done: boolean;
}



interface GitHubGridProps {
  title: string;
  subtitle?: string;
  days: GridDay[]; // ideally multiples of 7 (e.g. 84 days = 12 weeks)
  accentColor?: string;
}

export function GitHubGrid({
  title,
  subtitle,
  days,
  accentColor = "#22C55E",
}: GitHubGridProps) {
  // Agrupar en columnas de 7 días (semanas)
  const weeks: GridDay[][] = [];
  for (let i = 0; i < days.length; i += 7) {
    weeks.push(days.slice(i, i + 7));
  }

  const getCellColor = (d: GridDay) => {
    if (!d.scheduled) return "#F3F4F6"; // no tocaba
    if (!d.done) return "#FEE2E2"; // tocaba y se falló (rojo suave)
    if (d.level === 1) return "#BBF7D0";
    if (d.level === 2) return "#86EFAC";
    if (d.level === 3) return "#4ADE80";
    return accentColor; // nivel máximo
  };

  return (
    <View style={gridStyles.card}>
      <View style={gridStyles.header}>
        <Text style={gridStyles.title}>{title}</Text>
        {subtitle ? <Text style={gridStyles.subtitle}>{subtitle}</Text> : null}
      </View>

      <View style={gridStyles.gridRow}>
        {weeks.map((week, wIdx) => (
          <View key={wIdx} style={gridStyles.weekCol}>
            {week.map((day) => (
              <View
                key={day.date}
                style={[
                  gridStyles.cell,
                  { backgroundColor: getCellColor(day) },
                ]}
              />
            ))}
          </View>
        ))}
      </View>

      {/* Leyenda */}
      <View style={gridStyles.legendRow}>
        <View style={gridStyles.legendItem}>
          <View style={[gridStyles.legendDot, { backgroundColor: "#F3F4F6" }]} />
          <Text style={gridStyles.legendText}>Descanso</Text>
        </View>
        <View style={gridStyles.legendItem}>
          <View style={[gridStyles.legendDot, { backgroundColor: "#FEE2E2" }]} />
          <Text style={gridStyles.legendText}>Pendiente</Text>
        </View>
        <View style={gridStyles.legendItem}>
          <View
            style={[gridStyles.legendDot, { backgroundColor: accentColor }]}
          />
          <Text style={gridStyles.legendText}>Cumplido</Text>
        </View>
      </View>
    </View>
  );
}

const gridStyles = StyleSheet.create({
  card: {
    backgroundColor: "#F6F6F8",
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: "#ECEEF2",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  title: { fontSize: 14, fontWeight: "700", color: "#0B0B0D" },
  subtitle: { fontSize: 12, fontWeight: "600", color: "#6B7280" },
  gridRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 4,
  },
  weekCol: {
    flex: 1,
    gap: 4,
  },
  cell: {
    aspectRatio: 1,
    borderRadius: 4,
  },
  legendRow: {
    flexDirection: "row",
    justifyContent: "flex-end",
    gap: 12,
    marginTop: 10,
  },
  legendItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  legendDot: {
    width: 10,
    height: 10,
    borderRadius: 3,
  },
  legendText: {
    fontSize: 10,
    color: "#6B7280",
    fontWeight: "600",
  },
});