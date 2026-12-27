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
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { getSubGoalTodayStatus, useNemiStore } from "../store/useNemiStore";

import { styles } from "@/styles/hoy";
import { useT } from "../i18n";
export default function HoyScreen() {
  const { t, lang } = useT();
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

  const todayFormatted = new Date().toLocaleDateString(
    lang === "en" ? "en-US" : "es-MX",
    { weekday: "long", day: "numeric", month: "long" },
  );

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
                  <Text style={styles.linkBtnText}>{t.goConfig}</Text>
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
        <Text style={styles.header}>{t.todayGreeting}</Text>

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
              <Text style={styles.sectionTitle}>{t.stepsTitle}</Text>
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
              <Text style={styles.rewardText}>{t.stepsReward}</Text>
            </View>
          ) : (
            <Text style={styles.stepsRemaining}>
              {t.stepsRemaining((stepsTarget - stepsToday).toLocaleString())}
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
          t.forToday,
          todayItems,
          openToday,
          () => setOpenToday((v) => !v),
          "No tienes actividades diarias o semanales para hoy.",
        )}

        {/* --- DROPDOWN 2: PENDIENTES DEL MES --- */}
        {renderDropdown(
          t.monthlyPending,
          monthlyItems,
          openMonthly,
          () => setOpenMonthly((v) => !v),
          t.emptyMonthly,
        )}

        {/* --- DROPDOWN 3: PENDIENTES DEL AÑO (solo si tienes alguna) --- */}
        {yearlyItems.length > 0 &&
          renderDropdown(
            t.yearlyPending,
            yearlyItems,
            openYearly,
            () => setOpenYearly((v) => !v),
            t.emptyToday,
          )}

        {/* --- RESUMEN RÁPIDO DE METAS 8×8 --- */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <Text style={styles.sectionTitle}>{t.yourGoals}</Text>
            <TouchableOpacity
              style={styles.rowCenter}
              onPress={() => router.push("/metas")}
            >
              <Text style={styles.linkBtnText}>{t.seeAll}</Text>
              <ArrowRight size={14} color="#3B82F6" />
            </TouchableOpacity>
          </View>

          {goals.length === 0 ? (
            <Text style={styles.emptyText}>{t.goConfig}</Text>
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
                  {t.quickExpense}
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
                  {t.saveExpense}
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
      Esos dos textos (`Gasto rápido` y `Guardar gasto`) **ya existen en tu
      diccionario** `src/i18n/index.ts` como `t.quickExpense` y `t.saveExpense`,
      así que no hace falta agregar nada nuevo al diccionario.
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
                {t.quickExpense}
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
              placeholder={t.namePlaceholder}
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
              placeholder={t.amountPlaceholder}
              keyboardType="numeric"
              value={quickExpense.amount}
              onChangeText={(amount) =>
                setQuickExpense((q) => ({ ...q, amount }))
              }
            />

            <Text style={{ fontSize: 13, fontWeight: "600", marginBottom: 8 }}>
              {t.category}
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
                {t.saveExpense}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
      ```
    </View>
  );
}
