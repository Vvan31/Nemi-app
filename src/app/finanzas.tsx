import { FinStyles as styles } from "@/styles/finanzas";
import { Plus, Trash2, TrendingUp, Wallet, X } from "lucide-react-native";
import { useState } from "react";
import {
  Alert,
  Modal,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useT } from "../i18n";
import { useFinanceStore } from "../store/useFinanceStore";
import { TransactionType } from "../types/finance";

const fmt = (n: number) =>
  `$${n.toLocaleString("es-MX", { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`;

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
  const { t, lang, setLang } = useT();

  const [txModal, setTxModal] = useState<{
    open: boolean;
    type: TransactionType;
    title: string;
    amount: string;
    categoryId: string;
  }>({
    open: false,
    type: "expense",
    title: "",
    amount: "",
    categoryId: "",
  });

  const openModal = (type: TransactionType) => {
    const activeCats = categories.filter((c) => c.type === type && c.active);
    setTxModal({
      open: true,
      type,
      title: "",
      amount: "",
      categoryId: activeCats[0]?.id || "",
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
    });
    setTxModal((m) => ({ ...m, open: false }));
  };

  const currentMonthName = new Date().toLocaleDateString("es-MX", {
    month: "long",
    year: "numeric",
  });

  const monthPrefix = new Date().toISOString().slice(0, 7);
  const monthTxs = transactions.filter((t) => t.date.startsWith(monthPrefix));

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.dateText}>{currentMonthName}</Text>
      <Text style={styles.header}>{t.finance}</Text>

      {/* --- RESUMEN DEL MES --- */}
      <View style={styles.card}>
        <Text style={styles.sectionTitle}>{t.monthlySummary}</Text>
        <View style={styles.kpiGrid}>
          <View style={styles.kpiBox}>
            <Text style={styles.kpiLabel}>{t.incomesLabel}</Text>
            <Text style={[styles.kpiVal, { color: "#059669" }]}>
              {fmt(summary.income)}
            </Text>
          </View>
          <View style={styles.kpiBox}>
            <Text style={styles.kpiLabel}>{t.expensesLabel}</Text>
            <Text style={[styles.kpiVal, { color: "#DC2626" }]}>
              {fmt(summary.expenses)}
            </Text>
          </View>
          <View style={styles.kpiBox}>
            <Text style={styles.kpiLabel}>{t.savedLabel}</Text>
            <Text style={[styles.kpiVal, { color: "#2563EB" }]}>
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
            style={[styles.actionBtn, { backgroundColor: "#FEE2E2" }]}
            onPress={() => openModal("expense")}
          >
            <Plus size={14} color="#B91C1C" />
            <Text style={[styles.actionText, { color: "#B91C1C" }]}>
              {t.txExpense}
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.actionBtn, { backgroundColor: "#D1FAE5" }]}
            onPress={() => openModal("income")}
          >
            <Plus size={14} color="#047857" />
            <Text style={[styles.actionText, { color: "#047857" }]}>
              {t.txIncome}
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.actionBtn, { backgroundColor: "#DBEAFE" }]}
            onPress={() => openModal("saving")}
          >
            <Plus size={14} color="#1D4ED8" />
            <Text style={[styles.actionText, { color: "#1D4ED8" }]}>
              {t.txSaving}
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* --- CUENTAS DE AHORRO / RENDIMIENTO --- */}
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <View style={styles.rowCenter}>
            <Wallet size={18} color="#3B82F6" />
            <Text style={styles.sectionTitle}>{t.accountsAndInvestments}</Text>
          </View>
          <View style={styles.yieldBadge}>
            <TrendingUp size={13} color="#059669" />
            <Text style={styles.yieldText}>
              +{fmt(monthlyYield)}
              {t.perMonthShort}
            </Text>
          </View>
        </View>
        <Text style={styles.totalBig}>{fmt(totalSavings)} MXN</Text>

        {accounts.length === 0 ? (
          <Text style={styles.emptyText}>{t.emptyAccountsFinance}</Text>
        ) : (
          accounts.map((a) => {
            const base = a.capAmount
              ? Math.min(a.balance, a.capAmount)
              : a.balance;
            const estMonth = (base * (a.annualRatePct / 100)) / 12;
            return (
              <View key={a.id} style={styles.accountRow}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.txTitle}>{a.name}</Text>
                  <Text style={styles.txMeta}>
                    {a.annualRatePct}% {t.annualPctLabel}
                    {a.capAmount ? ` (${t.capLabel} ${fmt(a.capAmount)})` : ""}
                  </Text>
                </View>
                <View style={{ alignItems: "flex-end" }}>
                  <Text style={styles.txTitle}>{fmt(a.balance)}</Text>
                  <Text style={[styles.txMeta, { color: "#059669" }]}>
                    +{fmt(estMonth)}
                    {t.perMonthShort}
                  </Text>
                </View>
              </View>
            );
          })
        )}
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
            const color =
              tx.type === "income"
                ? "#059669"
                : tx.type === "saving"
                  ? "#2563EB"
                  : "#DC2626";
            const sign = tx.type === "income" ? "+" : "-";
            return (
              <View key={tx.id} style={styles.txRow}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.txTitle}>{tx.title}</Text>
                  <Text style={styles.txMeta}>
                    {catName} · {tx.date}
                  </Text>
                </View>
                <View style={styles.rowCenter}>
                  <Text style={[styles.txAmount, { color }]}>
                    {sign}
                    {fmt(tx.amount)}
                  </Text>
                  <TouchableOpacity onPress={() => deleteTransaction(tx.id)}>
                    <Trash2 size={16} color="#9CA3AF" />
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
                <X size={20} color="#6B7280" />
              </TouchableOpacity>
            </View>

            <TextInput
              style={styles.input}
              placeholder={t.namePlaceholder}
              placeholderTextColor="#9CA3AF"
              value={txModal.title}
              onChangeText={(title) => setTxModal((m) => ({ ...m, title }))}
            />
            <TextInput
              style={styles.input}
              placeholder={t.amountMxnPlaceholder}
              placeholderTextColor="#9CA3AF"
              keyboardType="numeric"
              value={txModal.amount}
              onChangeText={(amount) => setTxModal((m) => ({ ...m, amount }))}
            />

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
    </ScrollView>
  );
}
