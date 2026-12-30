import { COLORS } from "@/styles/common";
import { FinStyles as styles } from "@/styles/finanzas";
import {
  BarChart3,
  Plus,
  Trash2,
  TrendingUp,
  Wallet,
  X,
} from "lucide-react-native";
import { useState } from "react";
import {
  Alert,
  ImageBackground,
  Modal,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { FinanzasTrendsModal } from "../components/FinanzasTrendsModal";
import { useT } from "../i18n";
import { useFinanceStore } from "../store/useFinanceStore";
import { TransactionType } from "../types/finance";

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
    addTransaction,
    deleteTransaction,
    getMonthlySummary,
    getEstimatedMonthlyYield,
    getTotalSavingsBalance,
  } = useFinanceStore();

  const summary = getMonthlySummary();
  const totalSavings = getTotalSavingsBalance();
  const monthlyYield = getEstimatedMonthlyYield();
  const { t } = useT();

  const [txModal, setTxModal] = useState<{
    open: boolean;
    type: TransactionType;
    title: string;
    amount: string;
    categoryId: string;
    accountId: string;
  }>({
    open: false,
    type: "expense",
    title: "",
    amount: "",
    categoryId: "",
    accountId: "",
  });
  const [trendsOpen, setTrendsOpen] = useState(false);

  const openModal = (type: TransactionType) => {
    const activeCats = categories.filter((c) => c.type === type && c.active);
    setTxModal({
      open: true,
      type,
      title: "",
      amount: "",
      categoryId: activeCats[0]?.id || "",
      accountId: type === "saving" ? accounts[0]?.id || "" : "",
    });
  };

  const activeModalCats = categories.filter(
    (c) => c.type === txModal.type && c.active,
  );

  const handleSaveTx = () => {
    const num = parseFloat(txModal.amount);
    if (!txModal.title.trim() || isNaN(num) || num <= 0) {
      Alert.alert("Datos incompletos", "Escribe un nombre y un monto válido.");
      return;
    }
    addTransaction({
      title: txModal.title.trim(),
      amount: num,
      type: txModal.type,
      categoryId:
        txModal.categoryId || activeModalCats[0]?.id || "sin-categoria",
      accountId:
        txModal.type === "saving" ? txModal.accountId || undefined : undefined,
    });
    setTxModal((m) => ({ ...m, open: false }));
  };

  const currentMonthName = new Date().toLocaleDateString("es-MX", {
    month: "long",
    year: "numeric",
  });

  const monthPrefix = new Date().toISOString().slice(0, 7);
  const monthTxs = transactions.filter((tx) => tx.date.startsWith(monthPrefix));

  return (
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

        <Text style={styles.totalBigDark}>{fmt(totalSavings)}</Text>

        {accounts.length === 0 ? (
          <Text style={styles.emptyTextDark}>{t.emptyAccountsFinance}</Text>
        ) : (
          accounts.map((a) => {
            const base = a.capAmount
              ? Math.min(a.balance, a.capAmount)
              : a.balance;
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
        )}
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

        <View style={styles.actionRow}>
          <TouchableOpacity
            style={[styles.actionBtn, styles.actionBtnDark]}
            onPress={() => openModal("expense")}
          >
            <Plus size={14} color={COLORS.white} />
            <Text style={[styles.actionText, { color: COLORS.white }]}>
              {t.txExpense}
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.actionBtn, styles.actionBtnAccent]}
            onPress={() => openModal("income")}
          >
            <Plus size={14} color={COLORS.black} />
            <Text style={[styles.actionText, { color: COLORS.black }]}>
              {t.txIncome}
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.actionBtn, styles.actionBtnLight]}
            onPress={() => openModal("saving")}
          >
            <Plus size={14} color={COLORS.text} />
            <Text style={[styles.actionText, { color: COLORS.text }]}>
              {t.txSaving}
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* --- MOVIMIENTOS DEL MES --- */}
      <View style={styles.card}>
        <Text style={[styles.sectionTitle, { marginBottom: 10 }]}>
          {t.monthlyTxsTitle(monthTxs.length)}
        </Text>
        {monthTxs.length === 0 ? (
          <Text style={styles.emptyText}>{t.noTxsThisMonth}</Text>
        ) : (
          monthTxs.map((tx) => {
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
              <View key={tx.id} style={styles.txRow}>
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
                  <TouchableOpacity onPress={() => deleteTransaction(tx.id)}>
                    <Trash2 size={16} color={COLORS.textMuted} />
                  </TouchableOpacity>
                </View>
              </View>
            );
          })
        )}
      </View>

      {/* --- MODAL AGREGAR MOVIMIENTO --- */}
      <Modal visible={txModal.open} transparent animationType="fade">
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <View style={styles.cardHeader}>
              <Text style={styles.sectionTitle}>
                {t.registerTxTitle(
                  txModal.type === "expense"
                    ? t.txExpense.toLowerCase()
                    : txModal.type === "income"
                      ? t.txIncome.toLowerCase()
                      : t.txSaving.toLowerCase(),
                )}
              </Text>
              <TouchableOpacity
                onPress={() => setTxModal((m) => ({ ...m, open: false }))}
              >
                <X size={20} color={COLORS.textMuted} />
              </TouchableOpacity>
            </View>

            <TextInput
              style={styles.input}
              placeholder={t.namePlaceholder}
              placeholderTextColor={COLORS.placeholder}
              value={txModal.title}
              onChangeText={(title) => setTxModal((m) => ({ ...m, title }))}
            />
            <TextInput
              style={styles.input}
              placeholder={t.amountMxnPlaceholder}
              placeholderTextColor={COLORS.placeholder}
              keyboardType="numeric"
              value={txModal.amount}
              onChangeText={(amount) => setTxModal((m) => ({ ...m, amount }))}
            />

            {/* Selector de cuenta destino (solo para ahorro/inversión) */}
            {txModal.type === "saving" && accounts.length > 0 && (
              <>
                <Text style={styles.label}>Cuenta destino</Text>
                <View style={styles.catWrap}>
                  {accounts.map((a) => {
                    const active = txModal.accountId === a.id;
                    return (
                      <TouchableOpacity
                        key={a.id}
                        onPress={() =>
                          setTxModal((m) => ({ ...m, accountId: a.id }))
                        }
                        style={[styles.catPill, active && styles.catPillActive]}
                      >
                        <Text
                          style={[
                            styles.catText,
                            active && styles.catTextActive,
                          ]}
                        >
                          {a.name}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              </>
            )}

            <Text style={styles.label}>{t.category}</Text>
            <View style={styles.catWrap}>
              {activeModalCats.map((c) => {
                const active = txModal.categoryId === c.id;
                return (
                  <TouchableOpacity
                    key={c.id}
                    onPress={() =>
                      setTxModal((m) => ({ ...m, categoryId: c.id }))
                    }
                    style={[styles.catPill, active && styles.catPillActive]}
                  >
                    <Text
                      style={[styles.catText, active && styles.catTextActive]}
                    >
                      {c.name}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            <TouchableOpacity style={styles.primaryBtn} onPress={handleSaveTx}>
              <Text style={styles.primaryBtnText}>{t.save}</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* --- MODAL DE TRENDS / GRÁFICOS --- */}
      <FinanzasTrendsModal
        visible={trendsOpen}
        onClose={() => setTrendsOpen(false)}
      />
    </ScrollView>
  );
}
