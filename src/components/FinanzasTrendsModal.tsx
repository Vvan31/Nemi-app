import { X } from "lucide-react-native";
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
import { useFinanceStore } from "../store/useFinanceStore";

const RANGES = [1, 3, 6, 9, 12] as const;
type RangeOption = (typeof RANGES)[number];

const fmt = (n: number) =>
  `$${n.toLocaleString("es-MX", { maximumFractionDigits: 0 })}`;

// Formato corto para poner arriba de cada barra ($12k, $850, etc.)
const fmtShort = (n: number) => {
  if (n <= 0) return "";
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(n >= 10_000 ? 0 : 1)}k`;
  return `${Math.round(n)}`;
};

interface Props {
  visible: boolean;
  onClose: () => void;
}

export function FinanzasTrendsModal({ visible, onClose }: Props) {
  const { transactions, categories } = useFinanceStore();
  const { t, lang } = useT() as { t: any; lang?: string };
  const isEn = lang === "en";

  const [rangeMonths, setRangeMonths] = useState<RangeOption>(6);

  // Textos i18n con fallback seguro
  const labels = {
    title: t.financeTrendsTitle || (isEn ? "Finance Trends" : "Trends Finanzas"),
    income: t.txIncome || (isEn ? "Income" : "Ingreso"),
    expense: t.txExpense || (isEn ? "Expense" : "Gasto"),
    saving: t.txSaving || (isEn ? "Saving" : "Inversión"),
    general: t.generalCategory || (isEn ? "General" : "General"),
    periodTotals:
      t.periodTotals || (isEn ? "Period totals" : "Totales del periodo"),
    byCategory:
      t.expensesByCategory ||
      (isEn ? "Expenses by category" : "Gastos por categoría"),
    emptyExpenses:
      t.noExpensesThisPeriod ||
      (isEn
        ? "No expenses recorded in this period."
        : "Sin gastos registrados en este periodo."),
    rangeTitle: (n: number) =>
      t.lastNMonths
        ? t.lastNMonths(n)
        : n === 1
          ? isEn
            ? "This month"
            : "Este mes"
          : isEn
            ? `Last ${n} months`
            : `Últimos ${n} meses`,
  };

  // Datos agrupados según el rango elegido (1, 3, 6, 9 o 12 meses)
  const monthlyData = useMemo(() => {
    const months: {
      key: string;
      label: string;
      income: number;
      expense: number;
      saving: number;
    }[] = [];

    const locale = isEn ? "en-US" : "es-MX";
    const now = new Date();
    for (let i = rangeMonths - 1; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
      const label = d
        .toLocaleDateString(locale, { month: "short" })
        .replace(".", "");
      months.push({ key, label, income: 0, expense: 0, saving: 0 });
    }

    transactions.forEach((tx) => {
      const m = months.find((item) => tx.date.startsWith(item.key));
      if (!m) return;
      if (tx.type === "income") m.income += tx.amount;
      else if (tx.type === "expense") m.expense += tx.amount;
      else if (tx.type === "saving") m.saving += tx.amount;
    });

    const maxVal = Math.max(
      1,
      ...months.map((m) => Math.max(m.income, m.expense, m.saving)),
    );

    const totals = months.reduce(
      (acc, m) => ({
        income: acc.income + m.income,
        expense: acc.expense + m.expense,
        saving: acc.saving + m.saving,
      }),
      { income: 0, expense: 0, saving: 0 },
    );

    const validKeys = new Set(months.map((m) => m.key));
    return { months, maxVal, totals, validKeys };
  }, [transactions, rangeMonths, isEn]);

  // Gastos por categoría dentro del rango seleccionado
  const categoryBreakdown = useMemo(() => {
    const map: Record<string, number> = {};
    let total = 0;

    transactions
      .filter(
        (tx) =>
          tx.type === "expense" &&
          monthlyData.validKeys.has(tx.date.slice(0, 7)),
      )
      .forEach((tx) => {
        const name =
          categories.find((c) => c.id === tx.categoryId)?.name ||
          labels.general;
        map[name] = (map[name] || 0) + tx.amount;
        total += tx.amount;
      });

    return Object.entries(map)
      .map(([name, amount]) => ({
        name,
        amount,
        pct: total > 0 ? Math.round((amount / total) * 100) : 0,
      }))
      .sort((a, b) => b.amount - a.amount);
  }, [transactions, categories, monthlyData.validKeys, labels.general]);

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

          {/* Selector de rango: 1M / 3M / 6M / 9M / 12M */}
          <View style={s.rangeRow}>
            {RANGES.map((r) => {
              const active = rangeMonths === r;
              return (
                <TouchableOpacity
                  key={r}
                  onPress={() => setRangeMonths(r)}
                  style={[s.rangePill, active && s.rangePillActive]}
                >
                  <Text style={[s.rangeText, active && s.rangeTextActive]}>
                    {t.monthShortLabel ? t.monthShortLabel(r) : `${r}M`}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{ gap: 14, paddingBottom: 24 }}
          >
            {/* Resumen numérico del periodo */}
            <View style={s.totalsRow}>
              <View style={s.totalBox}>
                <Text style={s.totalLabel}>{labels.income}</Text>
                <Text style={[s.totalVal, { color: "#16A34A" }]}>
                  {fmt(monthlyData.totals.income)}
                </Text>
              </View>
              <View style={s.totalBox}>
                <Text style={s.totalLabel}>{labels.expense}</Text>
                <Text style={[s.totalVal, { color: "#DC2626" }]}>
                  {fmt(monthlyData.totals.expense)}
                </Text>
              </View>
              <View style={s.totalBox}>
                <Text style={s.totalLabel}>{labels.saving}</Text>
                <Text style={[s.totalVal, { color: "#D97706" }]}>
                  {fmt(monthlyData.totals.saving)}
                </Text>
              </View>
            </View>

            {/* Gráfico de barras con números arriba */}
            <View style={s.card}>
              <Text style={s.cardTitle}>{labels.rangeTitle(rangeMonths)}</Text>

              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={[
                  s.barsRow,
                  monthlyData.months.length <= 6 && { flex: 1 },
                ]}
              >
                {monthlyData.months.map((m) => (
                  <View
                    key={m.key}
                    style={[
                      s.monthCol,
                      monthlyData.months.length > 6
                        ? { width: 62 }
                        : { flex: 1 },
                    ]}
                  >
                    <View style={s.barGroup}>
                      {/* Ingreso */}
                      <View style={s.barWrapper}>
                        <Text style={s.barValue}>{fmtShort(m.income)}</Text>
                        <View
                          style={[
                            s.bar,
                            {
                              height: `${Math.max(m.income > 0 ? 6 : 2, (m.income / monthlyData.maxVal) * 100)}%`,
                              backgroundColor: "#22C55E",
                            },
                          ]}
                        />
                      </View>

                      {/* Gasto */}
                      <View style={s.barWrapper}>
                        <Text style={s.barValue}>{fmtShort(m.expense)}</Text>
                        <View
                          style={[
                            s.bar,
                            {
                              height: `${Math.max(m.expense > 0 ? 6 : 2, (m.expense / monthlyData.maxVal) * 100)}%`,
                              backgroundColor: "#EF4444",
                            },
                          ]}
                        />
                      </View>

                      {/* Inversión */}
                      <View style={s.barWrapper}>
                        <Text style={s.barValue}>{fmtShort(m.saving)}</Text>
                        <View
                          style={[
                            s.bar,
                            {
                              height: `${Math.max(m.saving > 0 ? 6 : 2, (m.saving / monthlyData.maxVal) * 100)}%`,
                              backgroundColor: "#FFB703",
                            },
                          ]}
                        />
                      </View>
                    </View>
                    <Text style={s.monthLabel}>{m.label}</Text>
                  </View>
                ))}
              </ScrollView>

              <View style={s.legend}>
                <View style={s.legendItem}>
                  <View style={[s.dot, { backgroundColor: "#22C55E" }]} />
                  <Text style={s.legendText}>{labels.income}</Text>
                </View>
                <View style={s.legendItem}>
                  <View style={[s.dot, { backgroundColor: "#EF4444" }]} />
                  <Text style={s.legendText}>{labels.expense}</Text>
                </View>
                <View style={s.legendItem}>
                  <View style={[s.dot, { backgroundColor: "#FFB703" }]} />
                  <Text style={s.legendText}>{labels.saving}</Text>
                </View>
              </View>
            </View>

            {/* Gastos por categoría */}
            <View style={s.card}>
              <Text style={s.cardTitle}>{labels.byCategory}</Text>
              {categoryBreakdown.length === 0 ? (
                <Text style={s.empty}>{labels.emptyExpenses}</Text>
              ) : (
                categoryBreakdown.map((item) => (
                  <View key={item.name} style={s.catRow}>
                    <View style={s.catHeader}>
                      <Text style={s.catName}>{item.name}</Text>
                      <Text style={s.catAmount}>
                        {fmt(item.amount)} · {item.pct}%
                      </Text>
                    </View>
                    <View style={s.track}>
                      <View style={[s.fill, { width: `${item.pct}%` }]} />
                    </View>
                  </View>
                ))
              )}
            </View>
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
    marginBottom: 12,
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
  rangeRow: {
    flexDirection: "row",
    gap: 8,
    marginBottom: 14,
  },
  rangePill: {
    flex: 1,
    paddingVertical: 7,
    borderRadius: 999,
    backgroundColor: "#F6F6F8",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#ECEEF2",
  },
  rangePillActive: {
    backgroundColor: "#0B0B0D",
    borderColor: "#0B0B0D",
  },
  rangeText: {
    fontSize: 12,
    fontWeight: "700",
    color: "#6B7280",
  },
  rangeTextActive: {
    color: "#FFB703",
  },
  totalsRow: {
    flexDirection: "row",
    gap: 8,
  },
  totalBox: {
    flex: 1,
    backgroundColor: "#F6F6F8",
    borderRadius: 16,
    padding: 12,
    borderWidth: 1,
    borderColor: "#ECEEF2",
  },
  totalLabel: {
    fontSize: 10,
    fontWeight: "700",
    color: "#6B7280",
    textTransform: "uppercase",
    marginBottom: 4,
  },
  totalVal: {
    fontSize: 14,
    fontWeight: "800",
  },
  card: {
    backgroundColor: "#F6F6F8",
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: "#ECEEF2",
  },
  cardTitle: {
    fontSize: 14,
    fontWeight: "700",
    color: "#0B0B0D",
    marginBottom: 14,
  },
  barsRow: {
    flexDirection: "row",
    alignItems: "flex-end",
    paddingTop: 18,
    paddingBottom: 4,
  },
  monthCol: { alignItems: "center" },
  barGroup: {
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "center",
    gap: 4,
    height: 124,
  },
  barWrapper: {
    alignItems: "center",
    justifyContent: "flex-end",
    height: "100%",
    width: 16,
  },
  barValue: {
    fontSize: 8,
    fontWeight: "700",
    color: "#4B5563",
    marginBottom: 3,
  },
  bar: { width: 8, borderRadius: 4 },
  monthLabel: {
    fontSize: 11,
    color: "#6B7280",
    fontWeight: "600",
    marginTop: 6,
    textTransform: "capitalize",
  },
  legend: {
    flexDirection: "row",
    justifyContent: "center",
    gap: 16,
    marginTop: 12,
  },
  legendItem: { flexDirection: "row", alignItems: "center", gap: 5 },
  dot: { width: 8, height: 8, borderRadius: 4 },
  legendText: { fontSize: 11, color: "#6B7280", fontWeight: "600" },
  catRow: { marginBottom: 12 },
  catHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 5,
  },
  catName: { fontSize: 13, fontWeight: "600", color: "#0B0B0D" },
  catAmount: { fontSize: 12, fontWeight: "700", color: "#6B7280" },
  track: {
    height: 7,
    backgroundColor: "#E5E7EB",
    borderRadius: 99,
    overflow: "hidden",
  },
  fill: { height: "100%", backgroundColor: "#0B0B0D", borderRadius: 99 },
  empty: {
    fontSize: 13,
    color: "#9CA3AF",
    textAlign: "center",
    paddingVertical: 12,
  },
});