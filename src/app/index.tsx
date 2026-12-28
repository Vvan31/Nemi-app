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
  Plus,
  RefreshCw,
  X,
} from "lucide-react-native";
import { useState } from "react";
import {
  ImageBackground,
  Modal,
  Platform,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { getSubGoalTodayStatus, useNemiStore } from "../store/useNemiStore";

import { COLORS } from "@/styles/common";
import { styles } from "@/styles/hoy";
import { useT } from "../i18n";
import {
  ensureHealthConnectReady,
  getTodaySteps,
} from "../services/healthConnect";

export default function HoyScreen() {
  const { t, lang } = useT();
  const router = useRouter();
  const {
    stepsToday,
    stepsTarget,
    setStepsToday,
    goals,
    getGoalProgress,
    toggleSubGoalForToday,
  } = useNemiStore();

  const syncSteps = async () => {
    if (Platform.OS !== "web") return;
    const ready = await ensureHealthConnectReady();
    if (!ready) return;
    const steps = await getTodaySteps();
    if (steps !== null) {
      setStepsToday(steps);
    }
  };

  const [openToday, setOpenToday] = useState(true);
  const [openMonthly, setOpenMonthly] = useState(true);
  const [openYearly, setOpenYearly] = useState(false);

  const stepsPct =
    stepsTarget > 0
      ? Math.min(100, Math.round((stepsToday / stepsTarget) * 100))
      : 0;
  const stepsCompleted = stepsToday >= stepsTarget;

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
              <ChevronUp size={18} color={COLORS.text} />
            ) : (
              <ChevronDown size={18} color={COLORS.textMuted} />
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
                  <ArrowRight size={14} color={COLORS.text} />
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
                    <CheckCircle2 size={22} color={COLORS.black} />
                  ) : (
                    <Circle size={22} color={COLORS.borderStrong} />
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

        {/* --- BENTO HERO NEGRO: PASOS (con calor + efecto gloss/ruido) --- */}
        <View style={styles.heroDark}>
          <ImageBackground
            source={require("@/assets/images/heat-bg.jpeg")}
            resizeMode="cover"
            // blurRadius={12}
            style={styles.heatBg}
          />
          <View style={styles.heatScrim} />

          <View style={styles.heroTopRow}>
            <View style={styles.rowCenter}>
              <View style={styles.iconBadgeDark}>
                <Footprints size={17} color={COLORS.white} />
              </View>
              <Text style={styles.heroTitle}>{t.stepsTitle}</Text>
            </View>

            {Platform.OS !== "web" && (
              <TouchableOpacity
                style={styles.syncBtnDark}
                onPress={syncSteps}
                hitSlop={8}
              >
                <RefreshCw size={15} color={COLORS.white} />
              </TouchableOpacity>
            )}
          </View>

          <View style={styles.stepsNumberRow}>
            <Text style={styles.stepsBigDark}>
              {stepsToday.toLocaleString()}
            </Text>
            <Text style={styles.stepsTargetDark}>
              {" "}
              / {stepsTarget.toLocaleString()}
            </Text>
          </View>

          <View style={styles.barTrackDark}>
            <View
              style={[
                styles.barFill,
                {
                  width: `${stepsPct}%`,
                  backgroundColor: COLORS.white,
                },
              ]}
            />
          </View>

          {stepsCompleted ? (
            <View style={styles.rewardBannerDark}>
              <Coffee size={15} color={COLORS.white} />
              <Text style={styles.rewardTextDark}>{t.stepsReward}</Text>
            </View>
          ) : (
            <Text style={styles.stepsRemainingDark}>
              {t.stepsRemaining((stepsTarget - stepsToday).toLocaleString())}
            </Text>
          )}
        </View>

        {/* --- DROPDOWN 1: PARA HOY (Diarias y Semanales) --- */}
        {renderDropdown(
          t.forToday,
          todayItems,
          openToday,
          () => setOpenToday((v) => !v),
          t.emptyToday,
        )}

        {/* --- DROPDOWN 2: PENDIENTES DEL MES --- */}
        {renderDropdown(
          t.monthlyPending,
          monthlyItems,
          openMonthly,
          () => setOpenMonthly((v) => !v),
          t.emptyMonthly,
        )}

        {/* --- DROPDOWN 3: PENDIENTES DEL AÑO --- */}
        {yearlyItems.length > 0 &&
          renderDropdown(
            t.yearlyPending,
            yearlyItems,
            openYearly,
            () => setOpenYearly((v) => !v),
            t.emptyYearly,
          )}

        {/* --- RESUMEN RÁPIDO DE METAS 8×8 --- */}
        {/* --- RESUMEN RÁPIDO DE METAS 8×8 (BLOQUE BENTO NEGRO) --- */}
        <View style={styles.goalsCardDark}>
          <View style={styles.cardHeader}>
            <Text style={styles.sectionTitleDark}>{t.yourGoals}</Text>
            <TouchableOpacity
              style={styles.rowCenter}
              onPress={() => router.push("/metas")}
            >
              <Text style={styles.linkBtnTextDark}>{t.seeAll}</Text>
              <ArrowRight size={14} color={COLORS.heatYellow} />
            </TouchableOpacity>
          </View>

          {goals.length === 0 ? (
            <Text style={styles.emptyTextDark}>{t.goConfig}</Text>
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
                        <Text
                          style={styles.goalMiniTitleDark}
                          numberOfLines={1}
                        >
                          {g.title}
                        </Text>
                      </View>
                      <Text style={styles.goalMiniPctDark}>{pct}%</Text>
                    </View>
                    <View style={styles.miniBarTrackDark}>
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
      </ScrollView>

      {/* --- BOTÓN FLOTANTE (FAB) --- */}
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
        <Plus size={24} color={COLORS.white} />
      </TouchableOpacity>

      {/* --- MODAL DE GASTO RÁPIDO --- */}
      <Modal visible={quickExpense.open} transparent animationType="fade">
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>{t.quickExpense}</Text>
              <TouchableOpacity
                onPress={() => setQuickExpense((q) => ({ ...q, open: false }))}
              >
                <X size={20} color={COLORS.textMuted} />
              </TouchableOpacity>
            </View>

            <TextInput
              style={styles.input}
              placeholderTextColor={COLORS.placeholder}
              placeholder={t.namePlaceholder}
              value={quickExpense.title}
              onChangeText={(title) =>
                setQuickExpense((q) => ({ ...q, title }))
              }
            />
            <TextInput
              style={styles.input}
              placeholderTextColor={COLORS.placeholder}
              placeholder={t.amountPlaceholder}
              keyboardType="numeric"
              value={quickExpense.amount}
              onChangeText={(amount) =>
                setQuickExpense((q) => ({ ...q, amount }))
              }
            />

            <Text style={styles.modalLabel}>{t.category}</Text>
            <View style={styles.catRow}>
              {expenseCats.map((c) => {
                const active = quickExpense.categoryId === c.id;
                return (
                  <TouchableOpacity
                    key={c.id}
                    onPress={() =>
                      setQuickExpense((q) => ({ ...q, categoryId: c.id }))
                    }
                    style={[styles.catPill, active && styles.catPillActive]}
                  >
                    <Text
                      style={[
                        styles.catPillText,
                        active && styles.catPillTextActive,
                      ]}
                    >
                      {c.name}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            <TouchableOpacity
              style={styles.saveBtn}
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
              <Text style={styles.saveBtnText}>{t.saveExpense}</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}