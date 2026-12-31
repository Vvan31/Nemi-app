import { COLORS, commonStyles } from "@/styles/common";
import { FinStyles as styles } from "@/styles/finanzas";
import { BarChart3, ChevronDown, ChevronLeft, ChevronRight, ChevronUp, Plus, Trash2, TrendingUp, Wallet, } from "lucide-react-native";
import { useState } from "react";
import { ImageBackground, ScrollView, Text, TouchableOpacity, View, } from "react-native";
import { FinanzasTrendsModal } from "../components/FinanzasTrendsModal";
import { QuickTransactionModal } from "../components/QuickTransactionModal";
import { useT } from "../i18n";
import { useFinanceStore } from "../store/useFinanceStore";
import { Transaction, TransactionType } from "../types/finance";

const fmt = (n: number) =>
  `$${n.toLocaleString("es-MX", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

export default function FinanzasScreen() {
  const {
    categories,
    accounts,
    transactions,
    deleteTransaction,
    getMonthlySummary,
    getEstimatedMonthlyYield,
    getTotalSavingsBalance,
  } = useFinanceStore();

  const [showAccounts, setShowAccounts] = useState(false);
  const [editingTx, setEditingTx] = useState<Transaction | null>(null);
  const summary = getMonthlySummary();
  const totalSavings = getTotalSavingsBalance();
  const monthlyYield = getEstimatedMonthlyYield();
  const { t , lang } = useT();
  const isEn = lang === "en";
  const [quickTxOpen, setQuickTxOpen] = useState(false);
  const [trendsOpen, setTrendsOpen] = useState(false);

  const currentMonthName = new Date().toLocaleDateString("es-MX", {
    month: "long",
    year: "numeric",
  });

  // --- FILTRAR MOVIMIENTOS DEL MES ---
  const [selectedDate, setSelectedDate] = useState(() => {
  const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });
  const [txFilter, setTxFilter] = useState<"all" | TransactionType>("all");

  const changeMonth = (delta: number) => {
    setSelectedDate(
      (prev) => new Date(prev.getFullYear(), prev.getMonth() + delta, 1),
    );
  };

  // Prefijo YYYY-MM en hora local (evita desfase UTC)
  const selectedYear = selectedDate.getFullYear();
  const selectedMonth = String(selectedDate.getMonth() + 1).padStart(2, "0");
  const monthPrefix = `${selectedYear}-${selectedMonth}`;

 const SHORT_MONTHS_ES = [
  "ene", "feb", "mar", "abr", "may", "jun",
  "jul", "ago", "sep", "oct", "nov", "dic",
];
const SHORT_MONTHS_EN = [
  "jan", "feb", "mar", "apr", "may", "jun",
  "jul", "aug", "sep", "oct", "nov", "dec",
];

const monthIndex = selectedDate.getMonth();
const shortMonth = isEn
  ? SHORT_MONTHS_EN[monthIndex]
  : SHORT_MONTHS_ES[monthIndex];

// Resultado: "Ene 2026" o "Jan 2026" (siempre 3 letras, sin punto)
const selectedMonthLabel = `${shortMonth} ${selectedYear}`;

  // Filtra primero por mes y luego por tipo
  const monthTxs = transactions.filter((tx) => tx.date.startsWith(monthPrefix));
  const filteredTxs =
    txFilter === "all"
      ? monthTxs
      : monthTxs.filter((tx) => tx.type === txFilter);

  return (
    <View style={{ flex: 1, backgroundColor: "#FFFFFF" }}>
      <ScrollView style={styles.container} contentContainerStyle={styles.content}>
        <Text style={styles.dateText}>{currentMonthName}</Text>

        {/* --- HEADER + BOTÓN GRÁFICOS --- */}
        <View
          style={{
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: 4,
          }}
        >
          <Text style={styles.header}>{t.finance}</Text>
          <TouchableOpacity
            onPress={() => setTrendsOpen(true)}
            style={{
              flexDirection: "row",
              alignItems: "center",
              gap: 6,
              backgroundColor: "#0B0B0D",
              paddingHorizontal: 12,
              paddingVertical: 8,
              borderRadius: 999,
            }}
          >
            <BarChart3 size={15} color="#FFB703" />
            <Text style={{ color: "#FFFFFF", fontSize: 12, fontWeight: "700" }}>
              Trends
            </Text>
          </TouchableOpacity>
        </View>

        {/* --- BENTO HERO NEGRO: CUENTAS DE AHORRO / RENDIMIENTO --- */}
        <View style={styles.heroDark}>
          <ImageBackground
            source={require("@/assets/images/heatbnw.jpg")}
            resizeMode="cover"
            style={styles.heatBg}
          />
          <View style={styles.heatScrim} />

          <TouchableOpacity
            activeOpacity={0.85}
            onPress={() => setShowAccounts((prev) => !prev)}
          >
            <View style={styles.cardHeader}>
              <View style={styles.rowCenter}>
                <Wallet size={17} color={COLORS.white} />
                <Text style={styles.heroTitle}>{t.accountsAndInvestments}</Text>
              </View>
              <View style={styles.yieldBadgeDark}>
                <TrendingUp size={13} color={COLORS.heatYellow} />
                <Text style={styles.yieldTextDark}>
                  +{fmt(monthlyYield)}
                  {t.perMonthShort}
                </Text>
              </View>
            </View>

            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "space-between",
              }}
            >
              <Text style={styles.totalBigDark}>{fmt(totalSavings)}</Text>
              {accounts.length > 0 &&
                (showAccounts ? (
                  <ChevronUp size={20} color={COLORS.white} />
                ) : (
                  <ChevronDown size={20} color={COLORS.white} />
                ))}
            </View>
          </TouchableOpacity>

          {showAccounts &&
            (accounts.length === 0 ? (
              <Text style={styles.emptyTextDark}>{t.emptyAccountsFinance}</Text>
            ) : (
              accounts.map((a) => {
                const base = a.capAmount ? Math.min(a.balance, a.capAmount) : a.balance;
                const estMonth = (base * (a.annualRatePct / 100)) / 12;
                return (
                  <View key={a.id} style={styles.accountRowDark}>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.accountTitleDark}>{a.name}</Text>
                      <Text style={styles.accountMetaDark}>
                        {a.annualRatePct}% {t.annualPctLabel}
                        {a.capAmount ? ` (${t.capLabel} ${fmt(a.capAmount)})` : ""}
                      </Text>
                    </View>
                    <View style={{ alignItems: "flex-end" }}>
                      <Text style={styles.accountTitleDark}>{fmt(a.balance)}</Text>
                      <Text style={styles.accountYieldDark}>
                        +{fmt(estMonth)}
                        {t.perMonthShort}
                      </Text>
                    </View>
                  </View>
                );
              })
            ))}
        </View>

        {/* --- RESUMEN DEL MES (BENTO CLARO) --- */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>{t.monthlySummary}</Text>
          <View style={styles.kpiGrid}>
            <View style={styles.kpiBox}>
              <Text style={styles.kpiLabel}>{t.incomesLabel}</Text>
              <Text style={[styles.kpiVal, { color: COLORS.success }]}>
                {fmt(summary.income)}
              </Text>
            </View>
            <View style={styles.kpiBox}>
              <Text style={styles.kpiLabel}>{t.expensesLabel}</Text>
              <Text style={[styles.kpiVal, { color: COLORS.danger }]}>
                {fmt(summary.expenses)}
              </Text>
            </View>
            <View style={styles.kpiBox}>
              <Text style={styles.kpiLabel}>{t.savedLabel}</Text>
              <Text style={[styles.kpiVal, { color: COLORS.heatBlue }]}>
                {fmt(summary.savings)}
              </Text>
            </View>
            <View style={styles.kpiBox}>
              <Text style={styles.kpiLabel}>{t.freeLabel}</Text>
              <Text style={styles.kpiVal}>{fmt(summary.balance)}</Text>
            </View>
          </View>
        </View>

        {/* --- MOVIMIENTOS DEL MES --- */}
        <View style={styles.card}>
          {/* Header con selector de mes */}
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "space-between",
              marginBottom: 10,
            }}
          >
            <Text style={styles.sectionTitle}>
              {t.monthlyTxsTitle(filteredTxs.length)}
            </Text>

            <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
              <TouchableOpacity
                onPress={() => changeMonth(-1)}
                hitSlop={8}
                style={{
                  padding: 4,
                  borderRadius: 999,
                  backgroundColor: "#F3F4F6",
                }}
              >
                <ChevronLeft size={16} color={COLORS.text} />
              </TouchableOpacity>

              <Text
                style={{
                  fontSize: 12,
                  fontWeight: "700",
                  color: COLORS.text,
                  textTransform: "capitalize",
                  minWidth: 90,
                  textAlign: "center",
                }}
              >
                {selectedMonthLabel}
              </Text>

              <TouchableOpacity
                onPress={() => changeMonth(1)}
                hitSlop={8}
                style={{
                  padding: 4,
                  borderRadius: 999,
                  backgroundColor: "#F3F4F6",
                }}
              >
                <ChevronRight size={16} color={COLORS.text} />
              </TouchableOpacity>
            </View>
          </View>

          {/* Filtros por tipo: Todos / Ingreso / Gasto / Ahorro */}
          <View
            style={{
              flexDirection: "row",
              gap: 6,
              marginBottom: 12,
            }}
          >
            {(
              [
                { key: "all", label: t.txAll },
                { key: "income", label: t.txIncome },
                { key: "expense", label: t.txExpense },
                { key: "saving", label: t.txSaving },
              ] as const
            ).map((f) => {
              const active = txFilter === f.key;
              const activeBg =
                f.key === "income"
                  ? COLORS.success
                  : f.key === "expense"
                    ? COLORS.danger
                    : f.key === "saving"
                      ? COLORS.heatBlue
                      : "#0B0B0D";

              return (
                <TouchableOpacity
                  key={f.key}
                  onPress={() => setTxFilter(f.key)}
                  activeOpacity={0.8}
                  style={{
                    flex: 1,
                    paddingVertical: 7,
                    borderRadius: 999,
                    alignItems: "center",
                    justifyContent: "center",
                    backgroundColor: active ? activeBg : "#F3F4F6",
                  }}
                >
                  <Text
                    style={{
                      fontSize: 11,
                      fontWeight: "700",
                      color: active ? COLORS.white : COLORS.textMuted,
                    }}
                  >
                    {f.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          {/* Lista filtrada */}
          {filteredTxs.length === 0 ? (
            <Text style={styles.emptyText}>{t.noTxsThisMonth}</Text>
          ) : (
            filteredTxs.map((tx) => {
              const catName =
                categories.find((c) => c.id === tx.categoryId)?.name ||
                t.generalCategory;
              const accName = tx.accountId
                ? accounts.find((a) => a.id === tx.accountId)?.name
                : undefined;
              const color =
                tx.type === "income"
                  ? COLORS.success
                  : tx.type === "saving"
                    ? COLORS.heatBlue
                    : COLORS.danger;
              const sign = tx.type === "income" ? "+" : "-";

              return (
                <TouchableOpacity
                  key={tx.id}
                  style={styles.txRow}
                  activeOpacity={0.7}
                  onPress={() => {
                    setEditingTx(tx);
                    setQuickTxOpen(true);
                  }}
                >
                  <View style={{ flex: 1 }}>
                    <Text style={styles.txTitle}>{tx.title}</Text>
                    <Text style={styles.txMeta}>
                      {catName}
                      {accName ? ` → ${accName}` : ""} · {tx.date}
                    </Text>
                  </View>
                  <View style={styles.rowCenter}>
                    <Text style={[styles.txAmount, { color }]}>
                      {sign}
                      {fmt(tx.amount)}
                    </Text>
                    <TouchableOpacity
                      hitSlop={8}
                      onPress={() => deleteTransaction(tx.id)}
                    >
                      <Trash2 size={16} color={COLORS.textMuted} />
                    </TouchableOpacity>
                  </View>
                </TouchableOpacity>
              );
            })
          )}
        </View>


      </ScrollView>

      {/* --- BOTÓN FLOTANTE (FAB) --- */}
      <TouchableOpacity
        style={commonStyles.fab}
        activeOpacity={0.85}
        onPress={() => {
          setEditingTx(null);
          setQuickTxOpen(true);
        }}
      >
        <Plus size={24} color={COLORS.white} />
      </TouchableOpacity>

      
        {/* --- MODAL REUTILIZABLE: GASTO / INGRESO / AHORRO --- */}
        <QuickTransactionModal
          visible={quickTxOpen}
          initialTx={editingTx}
          onClose={() => {
            setQuickTxOpen(false);
            setEditingTx(null);
          }}
        />

        {/* --- MODAL DE TRENDS / GRÁFICOS --- */}
        <FinanzasTrendsModal
          visible={trendsOpen}
          onClose={() => setTrendsOpen(false)}
        />
  </View>
  );
}