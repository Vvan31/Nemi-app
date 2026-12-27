import { Plus, Trash2, TrendingUp, Wallet, X } from "lucide-react-native";
import { useState } from "react";
import {
    Alert,
    Modal,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";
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
      <Text style={styles.header}>Finanzas</Text>

      {/* --- RESUMEN DEL MES --- */}
      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Resumen del mes</Text>
        <View style={styles.kpiGrid}>
          <View style={styles.kpiBox}>
            <Text style={styles.kpiLabel}>Ingresos</Text>
            <Text style={[styles.kpiVal, { color: "#059669" }]}>
              {fmt(summary.income)}
            </Text>
          </View>
          <View style={styles.kpiBox}>
            <Text style={styles.kpiLabel}>Gastos</Text>
            <Text style={[styles.kpiVal, { color: "#DC2626" }]}>
              {fmt(summary.expenses)}
            </Text>
          </View>
          <View style={styles.kpiBox}>
            <Text style={styles.kpiLabel}>Ahorrado</Text>
            <Text style={[styles.kpiVal, { color: "#2563EB" }]}>
              {fmt(summary.savings)}
            </Text>
          </View>
          <View style={styles.kpiBox}>
            <Text style={styles.kpiLabel}>Libre</Text>
            <Text style={styles.kpiVal}>{fmt(summary.balance)}</Text>
          </View>
        </View>

        <View style={styles.actionRow}>
          <TouchableOpacity
            style={[styles.actionBtn, { backgroundColor: "#FEE2E2" }]}
            onPress={() => openModal("expense")}
          >
            <Plus size={14} color="#B91C1C" />
            <Text style={[styles.actionText, { color: "#B91C1C" }]}>Gasto</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.actionBtn, { backgroundColor: "#D1FAE5" }]}
            onPress={() => openModal("income")}
          >
            <Plus size={14} color="#047857" />
            <Text style={[styles.actionText, { color: "#047857" }]}>
              Ingreso
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.actionBtn, { backgroundColor: "#DBEAFE" }]}
            onPress={() => openModal("saving")}
          >
            <Plus size={14} color="#1D4ED8" />
            <Text style={[styles.actionText, { color: "#1D4ED8" }]}>
              Ahorro
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* --- CUENTAS DE AHORRO / RENDIMIENTO --- */}
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <View style={styles.rowCenter}>
            <Wallet size={18} color="#3B82F6" />
            <Text style={styles.sectionTitle}>Cuentas e inversiones</Text>
          </View>
          <View style={styles.yieldBadge}>
            <TrendingUp size={13} color="#059669" />
            <Text style={styles.yieldText}>+{fmt(monthlyYield)}/mes</Text>
          </View>
        </View>
        <Text style={styles.totalBig}>{fmt(totalSavings)} MXN</Text>

        {accounts.length === 0 ? (
          <Text style={styles.emptyText}>
            Agrega tus cuentas (Nu, Cetes, GBM) en la pestaña Config.
          </Text>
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
                    {a.annualRatePct}% anual
                    {a.capAmount ? ` (tope ${fmt(a.capAmount)})` : ""}
                  </Text>
                </View>
                <View style={{ alignItems: "flex-end" }}>
                  <Text style={styles.txTitle}>{fmt(a.balance)}</Text>
                  <Text style={[styles.txMeta, { color: "#059669" }]}>
                    +{fmt(estMonth)}/mes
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
          Movimientos del mes ({monthTxs.length})
        </Text>
        {monthTxs.length === 0 ? (
          <Text style={styles.emptyText}>Sin registros este mes.</Text>
        ) : (
          monthTxs.map((t) => {
            const catName =
              categories.find((c) => c.id === t.categoryId)?.name || "General";
            const color =
              t.type === "income"
                ? "#059669"
                : t.type === "saving"
                  ? "#2563EB"
                  : "#DC2626";
            const sign = t.type === "income" ? "+" : "-";
            return (
              <View key={t.id} style={styles.txRow}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.txTitle}>{t.title}</Text>
                  <Text style={styles.txMeta}>
                    {catName} · {t.date}
                  </Text>
                </View>
                <View style={styles.rowCenter}>
                  <Text style={[styles.txAmount, { color }]}>
                    {sign}
                    {fmt(t.amount)}
                  </Text>
                  <TouchableOpacity onPress={() => deleteTransaction(t.id)}>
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
                Registrar{" "}
                {txModal.type === "expense"
                  ? "gasto"
                  : txModal.type === "income"
                    ? "ingreso"
                    : "ahorro"}
              </Text>
              <TouchableOpacity
                onPress={() => setTxModal((m) => ({ ...m, open: false }))}
              >
                <X size={20} color="#6B7280" />
              </TouchableOpacity>
            </View>

            <TextInput
              style={styles.input}
              placeholder="Nombre (ej. Café Starbucks)"
              value={txModal.title}
              onChangeText={(title) => setTxModal((m) => ({ ...m, title }))}
            />
            <TextInput
              style={styles.input}
              placeholder="Monto (MXN)"
              keyboardType="numeric"
              value={txModal.amount}
              onChangeText={(amount) => setTxModal((m) => ({ ...m, amount }))}
            />

            <Text style={styles.label}>Categoría</Text>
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
              <Text style={styles.primaryBtnText}>Guardar</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F9FAFB" },
  content: { padding: 16, paddingBottom: 40, gap: 16 },
  dateText: {
    fontSize: 13,
    fontWeight: "600",
    color: "#6B7280",
    textTransform: "capitalize",
    marginTop: 8,
  },
  header: { fontSize: 28, fontWeight: "700", color: "#111827", marginTop: -10 },
  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: "#E5E7EB",
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
  },
  rowCenter: { flexDirection: "row", alignItems: "center", gap: 8 },
  sectionTitle: { fontSize: 16, fontWeight: "700", color: "#111827" },
  kpiGrid: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginTop: 10 },
  kpiBox: {
    width: "48%",
    backgroundColor: "#F9FAFB",
    borderRadius: 12,
    padding: 12,
  },
  kpiLabel: { fontSize: 12, color: "#6B7280", fontWeight: "600" },
  kpiVal: { fontSize: 18, fontWeight: "800", color: "#111827", marginTop: 2 },
  actionRow: { flexDirection: "row", gap: 8, marginTop: 14 },
  actionBtn: {
    flex: 1,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 4,
    paddingVertical: 10,
    borderRadius: 10,
  },
  actionText: { fontSize: 13, fontWeight: "700" },
  yieldBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: "#ECFDF5",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  yieldText: { fontSize: 12, fontWeight: "700", color: "#059669" },
  totalBig: {
    fontSize: 28,
    fontWeight: "800",
    color: "#111827",
    marginBottom: 8,
  },
  accountRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 10,
    borderTopWidth: 1,
    borderTopColor: "#F3F4F6",
  },
  txRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 10,
    borderTopWidth: 1,
    borderTopColor: "#F3F4F6",
  },
  txTitle: { fontSize: 14, fontWeight: "600", color: "#1F2937" },
  txMeta: { fontSize: 12, color: "#6B7280", marginTop: 2 },
  txAmount: { fontSize: 15, fontWeight: "700" },
  emptyText: { fontSize: 14, color: "#9CA3AF", fontStyle: "italic" },
  modalBackdrop: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.45)",
    justifyContent: "center",
    padding: 20,
  },
  modalCard: { backgroundColor: "#FFFFFF", borderRadius: 16, padding: 18 },
  input: {
    borderWidth: 1,
    borderColor: "#D1D5DB",
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 15,
    color: "#111827",
    marginBottom: 12,
    backgroundColor: "#F9FAFB",
  },
  label: { fontSize: 13, fontWeight: "600", color: "#374151", marginBottom: 8 },
  catWrap: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginBottom: 16 },
  catPill: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 20,
    backgroundColor: "#F3F4F6",
  },
  catPillActive: { backgroundColor: "#111827" },
  catText: { fontSize: 13, color: "#4B5563", fontWeight: "500" },
  catTextActive: { color: "#FFFFFF", fontWeight: "600" },
  primaryBtn: {
    backgroundColor: "#111827",
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: "center",
  },
  primaryBtnText: { color: "#FFFFFF", fontWeight: "600", fontSize: 14 },
});
