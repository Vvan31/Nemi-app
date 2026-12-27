import { useFinanceStore } from "@/store/useFinanceStore";
import { useRouter } from "expo-router";
import {
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Circle,
  Coffee,
  Footprints,
  Minus,
  Plus,
  X,
} from "lucide-react-native";
import { useState } from "react";
import {
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { getSubGoalTodayStatus, useNemiStore } from "../store/useNemiStore";

export default function HoyScreen() {
  const router = useRouter();
  const {
    stepsToday,
    stepsTarget,
    addSteps,
    goals,
    getGoalProgress,
    toggleSubGoalForToday,
  } = useNemiStore();

  // Estado de los dropdowns
  const [openToday, setOpenToday] = useState(true);
  const [openMonthly, setOpenMonthly] = useState(true);
  const [openYearly, setOpenYearly] = useState(false);

  const stepsPct =
    stepsTarget > 0
      ? Math.min(100, Math.round((stepsToday / stepsTarget) * 100))
      : 0;
  const stepsCompleted = stepsToday >= stepsTarget;

  // Clasificamos las submetas según su frecuencia
  const allItems = goals.flatMap((g) =>
    g.subGoals.map((s) => {
      const { showToday, doneToday } = getSubGoalTodayStatus(s);
      return {
        goalId: g.id,
        goalTitle: g.title,
        goalColor: g.color,
        subGoal: s,
        showToday,
        doneToday,
      };
    }),
  );

  const todayItems = allItems.filter(
    (item) =>
      item.showToday &&
      (item.subGoal.frequency === "daily" ||
        item.subGoal.frequency === "weekly"),
  );
  const monthlyItems = allItems.filter(
    (item) => item.subGoal.frequency === "monthly",
  );
  const yearlyItems = allItems.filter(
    (item) => item.subGoal.frequency === "yearly",
  );

  const todayFormatted = new Date().toLocaleDateString("es-MX", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });

  // Helper reutilizable para renderizar cada dropdown
  const renderDropdown = (
    title: string,
    items: typeof allItems,
    isOpen: boolean,
    onToggle: () => void,
    emptyMessage: string,
  ) => {
    const doneCount = items.filter((i) => i.doneToday).length;

    return (
      <View style={styles.card}>
        <TouchableOpacity
          style={styles.dropdownHeader}
          activeOpacity={0.7}
          onPress={onToggle}
        >
          <Text style={styles.sectionTitle}>{title}</Text>
          <View style={styles.rowCenter}>
            <Text style={styles.countBadge}>
              {doneCount} / {items.length}
            </Text>
            {isOpen ? (
              <ChevronUp size={20} color="#374151" />
            ) : (
              <ChevronDown size={20} color="#374151" />
            )}
          </View>
        </TouchableOpacity>

        {isOpen && (
          <View style={styles.dropdownBody}>
            {items.length === 0 ? (
              <View style={styles.emptyBlock}>
                <Text style={styles.emptyText}>{emptyMessage}</Text>
                <TouchableOpacity
                  style={styles.linkBtn}
                  onPress={() => router.push("/config")}
                >
                  <Text style={styles.linkBtnText}>Configurar en Config</Text>
                  <ArrowRight size={14} color="#3B82F6" />
                </TouchableOpacity>
              </View>
            ) : (
              items.map((item) => (
                <TouchableOpacity
                  key={`${item.goalId}-${item.subGoal.id}`}
                  style={styles.habitRow}
                  activeOpacity={0.7}
                  onPress={() =>
                    toggleSubGoalForToday(item.goalId, item.subGoal.id)
                  }
                >
                  {item.doneToday ? (
                    <CheckCircle2 size={22} color="#10B981" />
                  ) : (
                    <Circle size={22} color="#D1D5DB" />
                  )}
                  <View style={{ flex: 1 }}>
                    <Text
                      style={[
                        styles.habitTitle,
                        item.doneToday && styles.habitTitleDone,
                      ]}
                    >
                      {item.subGoal.title}
                    </Text>
                    <View style={styles.rowCenter}>
                      <View
                        style={[
                          styles.miniDot,
                          { backgroundColor: item.goalColor },
                        ]}
                      />
                      <Text style={styles.goalTag}>
                        {item.goalTitle} · {item.subGoal.current}/
                        {item.subGoal.target} {item.subGoal.unit}
                      </Text>
                    </View>
                  </View>
                </TouchableOpacity>
              ))
            )}
          </View>
        )}
      </View>
    );
  };

  const { categories, addTransaction } = useFinanceStore();
  const expenseCats = categories.filter(
    (c) => c.type === "expense" && c.active,
  );

  const [quickExpense, setQuickExpense] = useState({
    open: false,
    title: "",
    amount: "",
    categoryId: expenseCats[0]?.id || "",
  });

  return (
    <View style={styles.container}>
      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.content}
      >
        <Text style={styles.dateText}>{todayFormatted}</Text>
        <Text style={styles.header}>Hola, hoy toca</Text>

        {/* --- TARJETA DE PASOS --- */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <View style={styles.rowCenter}>
              <View
                style={[
                  styles.iconBadge,
                  stepsCompleted && styles.iconBadgeSuccess,
                ]}
              >
                <Footprints
                  size={18}
                  color={stepsCompleted ? "#059669" : "#3B82F6"}
                />
              </View>
              <Text style={styles.sectionTitle}>Pasos del día</Text>
            </View>
            <Text style={styles.pctBadge}>{stepsPct}%</Text>
          </View>

          <View style={styles.stepsNumberRow}>
            <Text style={styles.stepsBig}>{stepsToday.toLocaleString()}</Text>
            <Text style={styles.stepsTarget}>
              {" "}
              / {stepsTarget.toLocaleString()}
            </Text>
          </View>

          <View style={styles.barTrack}>
            <View
              style={[
                styles.barFill,
                {
                  width: `${stepsPct}%`,
                  backgroundColor: stepsCompleted ? "#10B981" : "#3B82F6",
                },
              ]}
            />
          </View>

          {stepsCompleted ? (
            <View style={styles.rewardBanner}>
              <Coffee size={16} color="#065F46" />
              <Text style={styles.rewardText}>
                ¡Meta cumplida! Café desbloqueado para mañana.
              </Text>
            </View>
          ) : (
            <Text style={styles.stepsRemaining}>
              Te faltan {(stepsTarget - stepsToday).toLocaleString()} pasos para
              tu premio.
            </Text>
          )}

          <View style={styles.simRow}>
            <TouchableOpacity
              style={styles.simBtn}
              onPress={() => addSteps(-500)}
            >
              <Minus size={14} color="#374151" />
              <Text style={styles.simBtnText}>500</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.simBtn}
              onPress={() => addSteps(500)}
            >
              <Plus size={14} color="#374151" />
              <Text style={styles.simBtnText}>500</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.simBtn, styles.simBtnPrimary]}
              onPress={() => addSteps(1000)}
            >
              <Plus size={14} color="#FFFFFF" />
              <Text style={[styles.simBtnText, { color: "#FFFFFF" }]}>
                1,000
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* --- DROPDOWN 1: PARA HOY (Diarias y Semanales) --- */}
        {renderDropdown(
          "Para hoy",
          todayItems,
          openToday,
          () => setOpenToday((v) => !v),
          "No tienes actividades diarias o semanales para hoy.",
        )}

        {/* --- DROPDOWN 2: PENDIENTES DEL MES --- */}
        {renderDropdown(
          "Pendientes del mes",
          monthlyItems,
          openMonthly,
          () => setOpenMonthly((v) => !v),
          "No tienes submetas mensuales configuradas.",
        )}

        {/* --- DROPDOWN 3: PENDIENTES DEL AÑO (solo si tienes alguna) --- */}
        {yearlyItems.length > 0 &&
          renderDropdown(
            "Pendientes del año",
            yearlyItems,
            openYearly,
            () => setOpenYearly((v) => !v),
            "No tienes submetas anuales configuradas.",
          )}

        {/* --- RESUMEN RÁPIDO DE METAS 8×8 --- */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <Text style={styles.sectionTitle}>Tus metas 8×8</Text>
            <TouchableOpacity
              style={styles.rowCenter}
              onPress={() => router.push("/metas")}
            >
              <Text style={styles.linkBtnText}>Ver todas</Text>
              <ArrowRight size={14} color="#3B82F6" />
            </TouchableOpacity>
          </View>

          {goals.length === 0 ? (
            <Text style={styles.emptyText}>
              Crea tus metas en la pestaña Config para ver tu avance aquí.
            </Text>
          ) : (
            <View style={styles.goalsSummaryList}>
              {goals.slice(0, 4).map((g) => {
                const pct = getGoalProgress(g.id);
                return (
                  <TouchableOpacity
                    key={g.id}
                    style={styles.goalMiniRow}
                    onPress={() => router.push("/metas")}
                  >
                    <View style={styles.goalMiniTop}>
                      <View style={styles.rowCenter}>
                        <View
                          style={[
                            styles.colorDot,
                            { backgroundColor: g.color },
                          ]}
                        />
                        <Text style={styles.goalMiniTitle} numberOfLines={1}>
                          {g.title}
                        </Text>
                      </View>
                      <Text style={styles.goalMiniPct}>{pct}%</Text>
                    </View>
                    <View style={styles.miniBarTrack}>
                      <View
                        style={[
                          styles.barFill,
                          { width: `${pct}%`, backgroundColor: g.color },
                        ]}
                      />
                    </View>
                  </TouchableOpacity>
                );
              })}
            </View>
          )}
        </View>

        <Modal visible={quickExpense.open} transparent animationType="fade">
          <View
            style={{
              flex: 1,
              backgroundColor: "rgba(0,0,0,0.45)",
              justifyContent: "center",
              padding: 20,
            }}
          >
            <View
              style={{
                backgroundColor: "#FFFFFF",
                borderRadius: 16,
                padding: 18,
              }}
            >
              <View
                style={{
                  flexDirection: "row",
                  justifyContent: "space-between",
                  marginBottom: 12,
                }}
              >
                <Text style={{ fontSize: 16, fontWeight: "700" }}>
                  Gasto rápido
                </Text>
                <TouchableOpacity
                  onPress={() =>
                    setQuickExpense((q) => ({ ...q, open: false }))
                  }
                >
                  <X size={20} color="#6B7280" />
                </TouchableOpacity>
              </View>

              <TextInput
                style={{
                  borderWidth: 1,
                  borderColor: "#D1D5DB",
                  borderRadius: 10,
                  padding: 10,
                  marginBottom: 10,
                }}
                placeholder="Nombre (ej. Café Starbucks)"
                value={quickExpense.title}
                onChangeText={(title) =>
                  setQuickExpense((q) => ({ ...q, title }))
                }
              />
              <TextInput
                style={{
                  borderWidth: 1,
                  borderColor: "#D1D5DB",
                  borderRadius: 10,
                  padding: 10,
                  marginBottom: 12,
                }}
                placeholder="Monto (MXN)"
                keyboardType="numeric"
                value={quickExpense.amount}
                onChangeText={(amount) =>
                  setQuickExpense((q) => ({ ...q, amount }))
                }
              />

              <Text
                style={{ fontSize: 13, fontWeight: "600", marginBottom: 8 }}
              >
                Categoría
              </Text>
              <View
                style={{
                  flexDirection: "row",
                  flexWrap: "wrap",
                  gap: 8,
                  marginBottom: 16,
                }}
              >
                {expenseCats.map((c) => {
                  const active = quickExpense.categoryId === c.id;
                  return (
                    <TouchableOpacity
                      key={c.id}
                      onPress={() =>
                        setQuickExpense((q) => ({ ...q, categoryId: c.id }))
                      }
                      style={{
                        paddingHorizontal: 12,
                        paddingVertical: 7,
                        borderRadius: 20,
                        backgroundColor: active ? "#111827" : "#F3F4F6",
                      }}
                    >
                      <Text
                        style={{
                          color: active ? "#FFFFFF" : "#4B5563",
                          fontSize: 13,
                          fontWeight: "600",
                        }}
                      >
                        {c.name}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>

              <TouchableOpacity
                style={{
                  backgroundColor: "#111827",
                  paddingVertical: 12,
                  borderRadius: 10,
                  alignItems: "center",
                }}
                onPress={() => {
                  const amt = parseFloat(quickExpense.amount);
                  if (!quickExpense.title.trim() || isNaN(amt) || amt <= 0)
                    return;
                  addTransaction({
                    title: quickExpense.title.trim(),
                    amount: amt,
                    type: "expense",
                    categoryId:
                      quickExpense.categoryId ||
                      expenseCats[0]?.id ||
                      "sin-categoria",
                  });
                  setQuickExpense((q) => ({ ...q, open: false }));
                }}
              >
                <Text style={{ color: "#FFFFFF", fontWeight: "700" }}>
                  Guardar gasto
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>
      </ScrollView>

      {/* --- BOTÓN FLOTANTE (FAB) ABAJO A LA DERECHA --- */}
      <TouchableOpacity
        style={styles.fab}
        activeOpacity={0.85}
        onPress={() =>
          setQuickExpense({
            open: true,
            title: "",
            amount: "",
            categoryId: expenseCats[0]?.id || "",
          })
        }
      >
        <Plus size={26} color="#FFFFFF" />
      </TouchableOpacity>

      {/* --- MODAL DE GASTO RÁPIDO (déjalo aquí afuera del ScrollView) --- */}
      <Modal visible={quickExpense.open} transparent animationType="fade">
        <View
          style={{
            flex: 1,
            backgroundColor: "rgba(0,0,0,0.45)",
            justifyContent: "center",
            padding: 20,
          }}
        >
          <View
            style={{
              backgroundColor: "#FFFFFF",
              borderRadius: 16,
              padding: 18,
            }}
          >
            <View
              style={{
                flexDirection: "row",
                justifyContent: "space-between",
                marginBottom: 12,
              }}
            >
              <Text style={{ fontSize: 16, fontWeight: "700" }}>
                Gasto rápido
              </Text>
              <TouchableOpacity
                onPress={() => setQuickExpense((q) => ({ ...q, open: false }))}
              >
                <X size={20} color="#6B7280" />
              </TouchableOpacity>
            </View>

            <TextInput
              style={{
                borderWidth: 1,
                borderColor: "#D1D5DB",
                borderRadius: 10,
                padding: 10,
                marginBottom: 10,
              }}
              placeholder="Nombre (ej. Café Starbucks)"
              value={quickExpense.title}
              onChangeText={(title) =>
                setQuickExpense((q) => ({ ...q, title }))
              }
            />
            <TextInput
              style={{
                borderWidth: 1,
                borderColor: "#D1D5DB",
                borderRadius: 10,
                padding: 10,
                marginBottom: 12,
              }}
              placeholder="Monto (MXN)"
              keyboardType="numeric"
              value={quickExpense.amount}
              onChangeText={(amount) =>
                setQuickExpense((q) => ({ ...q, amount }))
              }
            />

            <Text style={{ fontSize: 13, fontWeight: "600", marginBottom: 8 }}>
              Categoría
            </Text>
            <View
              style={{
                flexDirection: "row",
                flexWrap: "wrap",
                gap: 8,
                marginBottom: 16,
              }}
            >
              {expenseCats.map((c) => {
                const active = quickExpense.categoryId === c.id;
                return (
                  <TouchableOpacity
                    key={c.id}
                    onPress={() =>
                      setQuickExpense((q) => ({ ...q, categoryId: c.id }))
                    }
                    style={{
                      paddingHorizontal: 12,
                      paddingVertical: 7,
                      borderRadius: 20,
                      backgroundColor: active ? "#111827" : "#F3F4F6",
                    }}
                  >
                    <Text
                      style={{
                        color: active ? "#FFFFFF" : "#4B5563",
                        fontSize: 13,
                        fontWeight: "600",
                      }}
                    >
                      {c.name}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            <TouchableOpacity
              style={{
                backgroundColor: "#111827",
                paddingVertical: 12,
                borderRadius: 10,
                alignItems: "center",
              }}
              onPress={() => {
                const amt = parseFloat(quickExpense.amount);
                if (!quickExpense.title.trim() || isNaN(amt) || amt <= 0)
                  return;
                addTransaction({
                  title: quickExpense.title.trim(),
                  amount: amt,
                  type: "expense",
                  categoryId:
                    quickExpense.categoryId ||
                    expenseCats[0]?.id ||
                    "sin-categoria",
                });
                setQuickExpense((q) => ({ ...q, open: false }));
              }}
            >
              <Text style={{ color: "#FFFFFF", fontWeight: "700" }}>
                Guardar gasto
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F9FAFB" },
  content: { padding: 16, paddingBottom: 40, gap: 16 },
  fab: {
    position: "absolute",
    right: 20,
    bottom: 20,
    width: 58,
    height: 58,
    borderRadius: 29,
    backgroundColor: "#111827",
    justifyContent: "center",
    alignItems: "center",
    // Sombra para Android y iOS
    elevation: 6,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
  },
  dateText: {
    fontSize: 13,
    fontWeight: "600",
    color: "#6B7280",
    textTransform: "capitalize",
    marginTop: 8,
  },
  header: {
    fontSize: 28,
    fontWeight: "700",
    color: "#111827",
    marginTop: -10,
  },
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
    marginBottom: 12,
  },
  dropdownHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  dropdownBody: { marginTop: 10 },
  rowCenter: { flexDirection: "row", alignItems: "center", gap: 8 },
  iconBadge: {
    width: 32,
    height: 32,
    borderRadius: 10,
    backgroundColor: "#EFF6FF",
    justifyContent: "center",
    alignItems: "center",
  },
  iconBadgeSuccess: { backgroundColor: "#ECFDF5" },
  sectionTitle: { fontSize: 16, fontWeight: "700", color: "#111827" },
  pctBadge: {
    fontSize: 13,
    fontWeight: "700",
    color: "#374151",
    backgroundColor: "#F3F4F6",
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
  },
  countBadge: {
    fontSize: 13,
    fontWeight: "600",
    color: "#4B5563",
    backgroundColor: "#F3F4F6",
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
  },
  stepsNumberRow: {
    flexDirection: "row",
    alignItems: "baseline",
    marginBottom: 10,
  },
  stepsBig: { fontSize: 32, fontWeight: "800", color: "#111827" },
  stepsTarget: { fontSize: 16, fontWeight: "500", color: "#9CA3AF" },
  barTrack: {
    height: 10,
    backgroundColor: "#E5E7EB",
    borderRadius: 5,
    overflow: "hidden",
  },
  miniBarTrack: {
    height: 6,
    backgroundColor: "#E5E7EB",
    borderRadius: 3,
    overflow: "hidden",
  },
  barFill: { height: "100%", borderRadius: 5 },
  stepsRemaining: { fontSize: 13, color: "#6B7280", marginTop: 10 },
  rewardBanner: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: "#ECFDF5",
    padding: 10,
    borderRadius: 10,
    marginTop: 10,
  },
  rewardText: { fontSize: 13, fontWeight: "600", color: "#065F46", flex: 1 },
  simRow: { flexDirection: "row", gap: 8, marginTop: 14 },
  simBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 4,
    backgroundColor: "#F3F4F6",
    paddingVertical: 8,
    borderRadius: 10,
  },
  simBtnPrimary: { backgroundColor: "#111827" },
  simBtnText: { fontSize: 13, fontWeight: "600", color: "#374151" },
  habitRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingVertical: 11,
    borderTopWidth: 1,
    borderTopColor: "#F3F4F6",
  },
  habitTitle: { fontSize: 15, fontWeight: "600", color: "#1F2937" },
  habitTitleDone: {
    color: "#9CA3AF",
    textDecorationLine: "line-through",
  },
  miniDot: { width: 8, height: 8, borderRadius: 4 },
  goalTag: { fontSize: 12, color: "#6B7280", marginTop: 2 },
  emptyBlock: { gap: 8, paddingTop: 4 },
  emptyText: { fontSize: 14, color: "#9CA3AF", fontStyle: "italic" },
  linkBtn: { flexDirection: "row", alignItems: "center", gap: 4 },
  linkBtnText: { fontSize: 13, fontWeight: "600", color: "#3B82F6" },
  goalsSummaryList: { gap: 12 },
  goalMiniRow: { gap: 6 },
  goalMiniTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  colorDot: { width: 10, height: 10, borderRadius: 5 },
  goalMiniTitle: { fontSize: 14, fontWeight: "600", color: "#1F2937" },
  goalMiniPct: { fontSize: 13, fontWeight: "700", color: "#374151" },
});
