import {
  ChevronDown,
  ChevronUp,
  Pencil,
  Plus,
  Trash2,
  X,
} from "lucide-react-native";
import { useState } from "react";
import {
  Alert,
  Modal,
  ScrollView,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useT } from "../i18n";
import { useFinanceStore } from "../store/useFinanceStore";
import {
  calculateAutoTarget,
  getTodayKey,
  useNemiStore,
} from "../store/useNemiStore";
import { TransactionType } from "../types/finance";
import { SubGoalFrequency } from "../types/goals";

import { commonStyles } from "../styles/common";
import { configStyles as styles } from "../styles/config";

const COLORS = [
  "#3B82F6",
  "#10B981",
  "#F59E0B",
  "#EC4899",
  "#8B5CF6",
  "#EF4444",
  "#06B6D4",
  "#6366F1",
];

const WEEK_DAYS = [
  { label: "L", value: 1 },
  { label: "M", value: 2 },
  { label: "X", value: 3 },
  { label: "J", value: 4 },
  { label: "V", value: 5 },
  { label: "S", value: 6 },
  { label: "D", value: 0 },
];

export default function ConfigScreen() {
  const {
    stepsTarget,
    setStepsTarget,
    goals,
    addGoal,
    updateGoal,
    deleteGoal,
    addSubGoal,
    updateSubGoal,
    deleteSubGoal,
  } = useNemiStore();

  const {
    categories,
    addCategory,
    toggleCategoryActive,
    deleteCategory,
    accounts,
    addAccount,
    updateAccount,
    deleteAccount,
  } = useFinanceStore();

  const [openHabitsSection, setOpenHabitsSection] = useState(true);
  const [openFinanceSection, setOpenFinanceSection] = useState(false);

  const [stepsInput, setStepsInput] = useState(String(stepsTarget));
  const [expandedGoalId, setExpandedGoalId] = useState<string | null>(null);

  const [goalModal, setGoalModal] = useState<{
    open: boolean;
    id?: string;
    title: string;
    color: string;
  }>({ open: false, title: "", color: COLORS[0] });

  const defaultStart = getTodayKey();
  const defaultEnd = "2027-12-31";
  const { t, lang, setLang } = useT();
  const [subModal, setSubModal] = useState<{
    open: boolean;
    goalId: string;
    subId?: string;
    title: string;
    unit: string;
    frequency: SubGoalFrequency;
    daysOfWeek: number[];
    startDate: string;
    endDate: string;
  }>({
    open: false,
    goalId: "",
    title: "",
    unit: "días",
    frequency: "daily",
    daysOfWeek: [1, 3, 5],
    startDate: defaultStart,
    endDate: defaultEnd,
  });

  // Modales de Finanzas
  const [catModal, setCatModal] = useState<{
    open: boolean;
    name: string;
    type: TransactionType;
  }>({ open: false, name: "", type: "expense" });

  const [accModal, setAccModal] = useState<{
    open: boolean;
    id?: string;
    name: string;
    balance: string;
    annualRatePct: string;
    capAmount: string;
  }>({
    open: false,
    name: "",
    balance: "",
    annualRatePct: "",
    capAmount: "",
  });

  const computedTarget = calculateAutoTarget(
    subModal.frequency,
    subModal.startDate,
    subModal.endDate,
    subModal.daysOfWeek,
  );

  const saveSteps = () => {
    const parsed = parseInt(stepsInput, 10);
    if (!isNaN(parsed) && parsed > 0) {
      setStepsTarget(parsed);
      Alert.alert(
        "Guardado",
        `Meta diaria de pasos: ${parsed.toLocaleString()}`,
      );
    }
  };

  const confirmDelete = (label: string, onConfirm: () => void) => {
    Alert.alert("Eliminar", `¿Seguro que quieres eliminar "${label}"?`, [
      { text: "Cancelar", style: "cancel" },
      { text: "Eliminar", style: "destructive", onPress: onConfirm },
    ]);
  };

  const toggleDay = (dayVal: number) => {
    setSubModal((m) => {
      const exists = m.daysOfWeek.includes(dayVal);
      return {
        ...m,
        daysOfWeek: exists
          ? m.daysOfWeek.filter((d) => d !== dayVal)
          : [...m.daysOfWeek, dayVal],
      };
    });
  };

  const formatSubMetaLabel = (freq: SubGoalFrequency, days?: number[]) => {
    if (freq === "daily") return "Diario";
    if (freq === "monthly") return "Mensual (desde el 1°)";
    if (freq === "yearly") return "Anual (desde el 1° ene)";
    if (!days || days.length === 0) return "Semanal";
    const dStr = WEEK_DAYS.filter((w) => days.includes(w.value))
      .map((w) => w.label)
      .join(" ");
    return `Semanal (${dStr})`;
  };

  const typeLabel = (type: TransactionType) =>
    type === "expense"
      ? t.txExpense
      : type === "income"
        ? t.txIncome
        : t.txSaving;
  return (
    <ScrollView
      style={commonStyles.container}
      contentContainerStyle={commonStyles.content}
    >
      <Text style={commonStyles.header}>{t.configTitle}</Text>

      {/* --- SELECTOR DE IDIOMA --- */}
      <View style={commonStyles.sectionCard}>
        <View style={[commonStyles.row, { justifyContent: "space-between" }]}>
          <Text style={commonStyles.sectionTitle}>{t.language}</Text>
          <View style={commonStyles.row}>
            {(["es", "en"] as const).map((l) => (
              <TouchableOpacity
                key={l}
                onPress={() => setLang(l)}
                style={[
                  styles.freqPill,
                  { paddingHorizontal: 14, flex: 0 },
                  lang === l && styles.freqPillActive,
                ]}
              >
                <Text
                  style={[styles.freqText, lang === l && styles.freqTextActive]}
                >
                  {l === "es" ? "ES" : "EN"}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      </View>

      {/* ======================================================= */}
      {/* DROPDOWN 1: HÁBITOS Y METAS                             */}
      {/* ======================================================= */}
      <View style={commonStyles.sectionCard}>
        <TouchableOpacity
          style={styles.accordionHeader}
          activeOpacity={0.7}
          onPress={() => setOpenHabitsSection((v) => !v)}
        >
          <Text style={styles.accordionTitle}>{t.habitsAndGoals}</Text>
          {openHabitsSection ? (
            <ChevronUp size={22} color="#111827" />
          ) : (
            <ChevronDown size={22} color="#111827" />
          )}
        </TouchableOpacity>

        {openHabitsSection && (
          <View style={styles.accordionBody}>
            {/* --- META DE PASOS --- */}
            <View style={styles.innerBlock}>
              <Text style={commonStyles.sectionTitle}>{t.dailyStepsGoal}</Text>
              <View style={[commonStyles.row, { marginTop: 8 }]}>
                <TextInput
                  style={[commonStyles.input, { flex: 1, marginBottom: 0 }]}
                  keyboardType="numeric"
                  value={stepsInput}
                  onChangeText={setStepsInput}
                  placeholder="6000"
                />
                <TouchableOpacity
                  style={commonStyles.primaryBtn}
                  onPress={saveSteps}
                >
                  <Text style={commonStyles.primaryBtnText}>{t.save}</Text>
                </TouchableOpacity>
              </View>
            </View>

            {/* --- METAS PRIMARIAS Y SUBMETAS --- */}
            <View style={commonStyles.divider} />
            <View style={commonStyles.sectionHeader}>
              <Text style={commonStyles.sectionTitle}>
                {t.goals8x8Title(goals.length)}
              </Text>
              <TouchableOpacity
                style={commonStyles.addBtn}
                onPress={() =>
                  setGoalModal({ open: true, title: "", color: COLORS[0] })
                }
              >
                <Plus size={16} color="#fff" />
                <Text style={commonStyles.addBtnText}>{t.newGoal}</Text>
              </TouchableOpacity>
            </View>

            {goals.length === 0 ? (
              <Text style={commonStyles.emptyText}>{t.createGoal}</Text>
            ) : (
              goals.map((g) => {
                const isOpen = expandedGoalId === g.id;
                return (
                  <View key={g.id} style={styles.goalBox}>
                    <TouchableOpacity
                      style={styles.goalHeader}
                      onPress={() => setExpandedGoalId(isOpen ? null : g.id)}
                    >
                      <View
                        style={[styles.colorDot, { backgroundColor: g.color }]}
                      />
                      <View style={{ flex: 1 }}>
                        <Text style={[styles.itemTitle, { fontWeight: "600" }]}>
                          {g.title} ({g.subGoals.length}/8)
                        </Text>
                        <Text style={styles.hintText}>
                          {isOpen ? t.hideSubgoals : t.tapToSeeSubgoals}
                        </Text>
                      </View>
                      <View style={styles.actions}>
                        <TouchableOpacity
                        style={{ marginRight: 10 }}
                          onPress={() =>
                            setGoalModal({
                              open: true,
                              id: g.id,
                              title: g.title,
                              color: g.color,
                            })
                          }
                        >
                          <Pencil size={17} color="#6B7280" />
                        </TouchableOpacity>
                        <TouchableOpacity 
                          onPress={() =>
                            confirmDelete(g.title, () => deleteGoal(g.id))
                          }
                        >
                          <Trash2 size={17} color="#EF4444" />
                        </TouchableOpacity>
                        {isOpen ? (
                          <ChevronUp size={18} color="#374151" />
                        ) : (
                          <ChevronDown size={18} color="#374151" />
                        )}
                      </View>
                    </TouchableOpacity>

                    {isOpen && (
                      <View style={styles.subList}>
                        {g.subGoals.map((s) => (
                          <View key={s.id} style={styles.subItem}>
                            <View style={{ flex: 1 }}>
                              <Text style={styles.subTitle}>{s.title}</Text>
                              <Text style={styles.subMeta}>
                                {s.current} / {s.target} {s.unit} ·{" "}
                                {formatSubMetaLabel(s.frequency, s.daysOfWeek)}
                              </Text>
                            </View>
                            <View style={styles.actions}>
                              <TouchableOpacity
                                onPress={() =>
                                  setSubModal({
                                    open: true,
                                    goalId: g.id,
                                    subId: s.id,
                                    title: s.title,
                                    unit: s.unit,
                                    frequency: s.frequency,
                                    daysOfWeek: s.daysOfWeek || [1, 3, 5],
                                    startDate: s.startDate || defaultStart,
                                    endDate: s.endDate || defaultEnd,
                                  })
                                }
                              >
                                <Pencil size={16} color="#6B7280" />
                              </TouchableOpacity>
                              <TouchableOpacity
                                onPress={() =>
                                  confirmDelete(s.title, () =>
                                    deleteSubGoal(g.id, s.id),
                                  )
                                }
                              >
                                <Trash2 size={16} color="#EF4444" />
                              </TouchableOpacity>
                            </View>
                          </View>
                        ))}
                        <TouchableOpacity
                          style={styles.addSubBtn}
                          onPress={() =>
                            setSubModal({
                              open: true,
                              goalId: g.id,
                              title: "",
                              unit: t.unitTimes,
                              frequency: "monthly",
                              daysOfWeek: [1, 3, 5],
                              startDate: defaultStart,
                              endDate: "2027-09-30",
                            })
                          }
                        >
                          <Plus size={14} color="#3B82F6" />
                          <Text style={styles.addSubText}>{t.addSubgoal}</Text>
                        </TouchableOpacity>
                      </View>
                    )}
                  </View>
                );
              })
            )}
          </View>
        )}
      </View>

      {/* ======================================================= */}
      {/* DROPDOWN 2: FINANZAS                                    */}
      {/* ======================================================= */}
      <View style={commonStyles.sectionCard}>
        <TouchableOpacity
          style={styles.accordionHeader}
          activeOpacity={0.7}
          onPress={() => setOpenFinanceSection((v) => !v)}
        >
          <Text style={styles.accordionTitle}>{t.finance}</Text>
          {openFinanceSection ? (
            <ChevronUp size={22} color="#111827" />
          ) : (
            <ChevronDown size={22} color="#111827" />
          )}
        </TouchableOpacity>

        {openFinanceSection && (
          <View style={styles.accordionBody}>
            {/* --- CUENTAS DE AHORRO / INVERSIÓN --- */}
            <View style={commonStyles.sectionHeader}>
              <Text style={commonStyles.sectionTitle}>
                {t.accounts} ({accounts.length})
              </Text>
              <TouchableOpacity
                style={commonStyles.addBtn}
                onPress={() =>
                  setAccModal({
                    open: true,
                    name: "",
                    balance: "",
                    annualRatePct: "",
                    capAmount: "",
                  })
                }
              >
                <Plus size={16} color="#fff" />
                <Text style={commonStyles.addBtnText}>{t.account}</Text>
              </TouchableOpacity>
            </View>

            {accounts.length === 0 ? (
              <Text style={commonStyles.emptyText}>{t.emptyAccounts}</Text>
            ) : (
              accounts.map((a) => (
                <View key={a.id} style={styles.goalBox}>
                  <View style={styles.goalHeader}>
                    <View style={{ flex: 1 }}>
                      <Text style={[styles.itemTitle, { fontWeight: "600" }]}>
                        {a.name}
                      </Text>
                      <Text style={styles.hintText}>
                        ${a.balance.toLocaleString("es-MX")} · {a.annualRatePct}
                        % {t.annualPctLabel}
                        {a.capAmount
                          ? ` (${t.capLabel} $${a.capAmount.toLocaleString("es-MX")})`
                          : ""}
                      </Text>
                    </View>
                    <View style={styles.actions}>
                      <TouchableOpacity
                        onPress={() =>
                          setAccModal({
                            open: true,
                            id: a.id,
                            name: a.name,
                            balance: String(a.balance),
                            annualRatePct: String(a.annualRatePct),
                            capAmount: a.capAmount ? String(a.capAmount) : "",
                          })
                        }
                      >
                        <Pencil size={17} color="#6B7280" />
                      </TouchableOpacity>
                      <TouchableOpacity
                        onPress={() =>
                          confirmDelete(a.name, () => deleteAccount(a.id))
                        }
                      >
                        <Trash2 size={17} color="#EF4444" />
                      </TouchableOpacity>
                    </View>
                  </View>
                </View>
              ))
            )}

            {/* --- CATEGORÍAS DE FINANZAS --- */}
            <View style={commonStyles.divider} />
            <View style={commonStyles.sectionHeader}>
              <Text style={commonStyles.sectionTitle}>
                {t.categories} ({categories.length})
              </Text>
              <TouchableOpacity
                style={commonStyles.addBtn}
                onPress={() =>
                  setCatModal({ open: true, name: "", type: "expense" })
                }
              >
                <Plus size={16} color="#fff" />
                <Text style={commonStyles.addBtnText}>{t.category}</Text>
              </TouchableOpacity>
            </View>

            {categories.map((c) => (
              <View key={c.id} style={styles.catRow}>
                <View style={{ flex: 1 }}>
                  <Text
                    style={[
                      styles.itemTitle,
                      !c.active && { color: "#9CA3AF" },
                    ]}
                  >
                    {c.name}
                  </Text>
                  <Text style={styles.hintText}>{typeLabel(c.type)}</Text>
                </View>
                <View style={styles.actions}>
                  <Switch
                    value={c.active}
                    onValueChange={() => toggleCategoryActive(c.id)}
                  />
                  <TouchableOpacity
                    onPress={() =>
                      confirmDelete(c.name, () => deleteCategory(c.id))
                    }
                  >
                    <Trash2 size={16} color="#EF4444" />
                  </TouchableOpacity>
                </View>
              </View>
            ))}
          </View>
        )}
      </View>

      {/* --- MODAL META PRIMARIA --- */}
      <Modal visible={goalModal.open} transparent animationType="fade">
        <View style={commonStyles.modalBackdrop}>
          <View style={commonStyles.modalCard}>
            <View style={commonStyles.sectionHeader}>
              <Text style={commonStyles.sectionTitle}>
                {goalModal.id ? t.editGoal : t.newPrimaryGoal}
              </Text>
              <TouchableOpacity
                onPress={() =>
                  setGoalModal({ open: false, title: "", color: COLORS[0] })
                }
              >
                <X size={20} color="#6B7280" />
              </TouchableOpacity>
            </View>
            <TextInput
              style={commonStyles.input}
              placeholder={t.goalPlaceholder}
              placeholderTextColor="#9CA3AF"

              value={goalModal.title}
              onChangeText={(title) => setGoalModal((m) => ({ ...m, title }))}
            />
            <Text style={commonStyles.label}>{t.color}</Text>
            <View style={styles.colorRow}>
              {COLORS.map((c) => (
                <TouchableOpacity
                  key={c}
                  onPress={() => setGoalModal((m) => ({ ...m, color: c }))}
                  style={[
                    styles.colorSwatch,
                    { backgroundColor: c },
                    goalModal.color === c && styles.colorSwatchActive,
                  ]}
                />
              ))}
            </View>
            <TouchableOpacity
              style={commonStyles.primaryBtn}
              onPress={() => {
                if (!goalModal.title.trim()) return;
                if (goalModal.id)
                  updateGoal(goalModal.id, {
                    title: goalModal.title,
                    color: goalModal.color,
                  });
                else addGoal(goalModal.title, goalModal.color);
                setGoalModal({ open: false, title: "", color: COLORS[0] });
              }}
            >
              <Text style={commonStyles.primaryBtnText}>{t.saveGoal}</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* --- MODAL SUBMETA --- */}
      <Modal visible={subModal.open} transparent animationType="fade">
        <View style={commonStyles.modalBackdrop}>
          <View style={commonStyles.modalCard}>
            <View style={commonStyles.sectionHeader}>
              <Text style={commonStyles.sectionTitle}>
                {subModal.subId ? t.editSubgoal : t.newSubgoal}
              </Text>
              <TouchableOpacity
                onPress={() => setSubModal((m) => ({ ...m, open: false }))}
              >
                <X size={20} color="#6B7280" />
              </TouchableOpacity>
            </View>

            <TextInput
              style={commonStyles.input}
              placeholderTextColor="#9CA3AF"
              placeholder={t.subgoalPlaceholder}
              value={subModal.title}
              onChangeText={(title) => setSubModal((m) => ({ ...m, title }))}
            />

            <Text style={commonStyles.label}>{t.frequency}</Text>
            <View style={styles.freqRow}>
              {(
                [
                  { key: "daily", label: t.freqDaily, unit: t.unitDays },
                  { key: "weekly", label: t.freqWeekly, unit: t.unitSessions },
                  { key: "monthly", label: t.freqMonthly, unit: t.unitTimes },
                  { key: "yearly", label: t.freqYearly, unit: t.unitTimes },
                ] as const
              ).map((f) => (
                <TouchableOpacity
                  key={f.key}
                  onPress={() =>
                    setSubModal((m) => ({
                      ...m,
                      frequency: f.key,
                      unit: f.unit,
                    }))
                  }
                  style={[
                    styles.freqPill,
                    subModal.frequency === f.key && styles.freqPillActive,
                  ]}
                >
                  <Text
                    style={[
                      styles.freqText,
                      subModal.frequency === f.key && styles.freqTextActive,
                    ]}
                  >
                    {f.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            {subModal.frequency === "weekly" && (
              <>
                <Text style={commonStyles.label}>{t.whichDaysToday}</Text>
                <View style={styles.daysRow}>
                  {WEEK_DAYS.map((d) => {
                    const active = subModal.daysOfWeek.includes(d.value);
                    return (
                      <TouchableOpacity
                        key={d.value}
                        onPress={() => toggleDay(d.value)}
                        style={[styles.dayPill, active && styles.dayPillActive]}
                      >
                        <Text
                          style={[
                            styles.dayText,
                            active && styles.dayTextActive,
                          ]}
                        >
                          {d.label}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              </>
            )}

            {subModal.frequency === "monthly" && (
              <Text style={styles.infoNote}>{t.monthlyInfoNote}</Text>
            )}
            {subModal.frequency === "yearly" && (
              <Text style={styles.infoNote}>{t.yearlyInfoNote}</Text>
            )}

            <Text style={commonStyles.label}>{t.dateRangeLabel}</Text>
            <View style={commonStyles.row}>
              <TextInput
                style={[commonStyles.input, { flex: 1 }]}
                placeholder={t.startDatePlaceholder}
                placeholderTextColor="#9CA3AF"
                value={subModal.startDate}
                onChangeText={(startDate) =>
                  setSubModal((m) => ({ ...m, startDate }))
                }
              />
              <TextInput
                style={[commonStyles.input, { flex: 1 }]}
                placeholder={t.endDatePlaceholder}
                placeholderTextColor="#9CA3AF"
                value={subModal.endDate}
                onChangeText={(endDate) =>
                  setSubModal((m) => ({ ...m, endDate }))
                }
              />
            </View>

            <View style={styles.previewBox}>
              <Text style={styles.previewText}>
                {t.autoTargetPreview}{" "}
                <Text style={{ fontWeight: "800", color: "#1D4ED8" }}>
                  0 / {computedTarget} {subModal.unit}
                </Text>
              </Text>
            </View>

            <TouchableOpacity
              style={commonStyles.primaryBtn}
              onPress={() => {
                if (!subModal.title.trim()) return;
                const payload = {
                  title: subModal.title.trim(),
                  target: computedTarget,
                  unit: subModal.unit.trim() || t.unitTimes,
                  frequency: subModal.frequency,
                  daysOfWeek:
                    subModal.frequency === "weekly" ? subModal.daysOfWeek : [],
                  startDate: subModal.startDate,
                  endDate: subModal.endDate,
                };

                if (subModal.subId) {
                  updateSubGoal(subModal.goalId, subModal.subId, payload);
                } else {
                  addSubGoal(subModal.goalId, { ...payload, current: 0 });
                }
                setSubModal((m) => ({ ...m, open: false }));
              }}
            >
              <Text style={commonStyles.primaryBtnText}>{t.saveSubgoal}</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* --- MODAL CUENTA DE AHORRO --- */}
      <Modal visible={accModal.open} transparent animationType="fade">
        <View style={commonStyles.modalBackdrop}>
          <View style={commonStyles.modalCard}>
            <View style={commonStyles.sectionHeader}>
              <Text style={commonStyles.sectionTitle}>
                {accModal.id ? t.editaccount : t.newAccount}
              </Text>
              <TouchableOpacity
                onPress={() => setAccModal((m) => ({ ...m, open: false }))}
              >
                <X size={20} color="#6B7280" />
              </TouchableOpacity>
            </View>
            <TextInput
              style={commonStyles.input}
              placeholderTextColor="#9CA3AF"
              placeholder={t.accountNamePlaceholder}
              value={accModal.name}
              onChangeText={(name) => setAccModal((m) => ({ ...m, name }))}
            />
            <TextInput
              style={commonStyles.input}
              placeholder={t.balancePlaceholder}
              placeholderTextColor="#9CA3AF"
              keyboardType="numeric"
              value={accModal.balance}
              onChangeText={(balance) =>
                setAccModal((m) => ({ ...m, balance }))
              }
            />
            <View style={commonStyles.row}>
              <TextInput
                style={[commonStyles.input, { flex: 1 }]}
                placeholder={t.annualRatePlaceholder}
                placeholderTextColor="#9CA3AF"
                keyboardType="numeric"
                value={accModal.annualRatePct}
                onChangeText={(annualRatePct) =>
                  setAccModal((m) => ({ ...m, annualRatePct }))
                }
              />
              <TextInput
                style={[commonStyles.input, { flex: 1 }]}
                placeholder={t.capPlaceholder}
                placeholderTextColor="#9CA3AF"
                keyboardType="numeric"
                value={accModal.capAmount}
                onChangeText={(capAmount) =>
                  setAccModal((m) => ({ ...m, capAmount }))
                }
              />
            </View>
            <TouchableOpacity
              style={commonStyles.primaryBtn}
              onPress={() => {
                const balance = parseFloat(accModal.balance) || 0;
                const annualRatePct = parseFloat(accModal.annualRatePct) || 0;
                const capParsed = parseFloat(accModal.capAmount);
                const capAmount =
                  !isNaN(capParsed) && capParsed > 0 ? capParsed : undefined;

                if (!accModal.name.trim()) return;
                const payload = {
                  name: accModal.name.trim(),
                  balance,
                  annualRatePct,
                  capAmount,
                };
                if (accModal.id) updateAccount(accModal.id, payload);
                else addAccount(payload);
                setAccModal((m) => ({ ...m, open: false }));
              }}
            >
              <Text style={commonStyles.primaryBtnText}>{t.save}</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* --- MODAL CATEGORÍA DE FINANZAS --- */}
      <Modal visible={catModal.open} transparent animationType="fade">
        <View style={commonStyles.modalBackdrop}>
          <View style={commonStyles.modalCard}>
            <View style={commonStyles.sectionHeader}>
              <Text style={commonStyles.sectionTitle}>{t.newCategory}</Text>
              <TouchableOpacity
                onPress={() => setCatModal((m) => ({ ...m, open: false }))}
              >
                <X size={20} color="#6B7280" />
              </TouchableOpacity>
            </View>
            <TextInput
              style={commonStyles.input}
              placeholder={t.categoryPlaceholder}
              placeholderTextColor="#9CA3AF"
              value={catModal.name}
              onChangeText={(name) => setCatModal((m) => ({ ...m, name }))}
            />
            <Text style={commonStyles.label}>{t.typeLabelTitle}</Text>
            <View style={styles.freqRow}>
              {(["expense", "income", "saving"] as const).map((txType) => (
                <TouchableOpacity
                  key={txType}
                  onPress={() => setCatModal((m) => ({ ...m, type: txType }))}
                  style={[
                    styles.freqPill,
                    catModal.type === txType && styles.freqPillActive,
                  ]}
                >
                  <Text
                    style={[
                      styles.freqText,
                      catModal.type === txType && styles.freqTextActive,
                    ]}
                  >
                    {typeLabel(txType)}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
            <TouchableOpacity
              style={commonStyles.primaryBtn}
              onPress={() => {
                if (!catModal.name.trim()) return;
                addCategory(catModal.name, catModal.type);
                setCatModal({ open: false, name: "", type: "expense" });
              }}
            >
              <Text style={commonStyles.primaryBtnText}>{t.saveCategory}</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
}
