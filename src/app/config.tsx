import DateTimePicker, {
  DateTimePickerEvent,
} from "@react-native-community/datetimepicker";
import {
  Calendar,
  ChevronDown,
  ChevronUp,
  Download,
  Pencil,
  Plus,
  Trash2,
  Upload,
  X,
} from "lucide-react-native";
import { useState } from "react";
import {
  Alert,
  ImageBackground,
  KeyboardAvoidingView,
  Modal,
  Platform,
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

import { exportLocalBackup, importLocalBackup } from "@/services/backupService";
import { COLORS as THEME, commonStyles } from "../styles/common";
import { configStyles as styles } from "../styles/config";

const GOAL_COLORS = [
  "#0A0A0D", // negro carbón (minimalista)
  "#F59E0B", // ámbar calor
  "#FF6B1A", // naranja térmico
  "#FF3358", // rojo coral
  "#D9267B", // magenta profundo
  "#7C3AED", // violeta aura
  "#4338CA", // índigo eléctrico
  "#2563EB", // azul cobalto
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

  // Guarda la fecha como Date (o string YYYY-MM-DD)
  const [targetDate, setTargetDate] = useState<Date>(new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);

  const onChangeDate = (event: DateTimePickerEvent, selected?: Date) => {
    // En Android el diálogo se cierra solo al tocar Aceptar/Cancelar
    if (Platform.OS === "android") {
      setShowDatePicker(false);
    }
    if (event.type === "set" && selected) {
      setTargetDate(selected);
    }
  };

  const [activeDateField, setActiveDateField] = useState<
    "startDate" | "endDate" | null
  >(null);

  const parseLocalDate = (dateStr?: string): Date => {
    if (!dateStr || !/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return new Date();
    const [y, m, d] = dateStr.split("-").map(Number);
    return new Date(y, m - 1, d);
  };

  const formatLocalDate = (date: Date): string => {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, "0");
    const d = String(date.getDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
  };

  const handleDateChange = (
    event: DateTimePickerEvent,
    selectedDate?: Date,
  ) => {
    const field = activeDateField;
    if (Platform.OS === "android") {
      setActiveDateField(null);
    }
    if (event.type === "set" && selectedDate && field) {
      const formatted = formatLocalDate(selectedDate);
      setSubModal((m) => ({ ...m, [field]: formatted }));
    }
  };

  // Export import information
  const handleExport = async () => {
    try {
      const res = await exportLocalBackup();
      if (!res.ok && res.message) {
        Alert.alert("No se pudo exportar", res.message);
      }
    } catch {
      Alert.alert("Error", "Ocurrió un problema al generar el archivo.");
    }
  };

  const handleImport = () => {
    Alert.alert(
      "Importar respaldo",
      "Esto reemplazará tus metas y finanzas actuales con los datos del archivo .json. ¿Continuar?",
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Importar",
          style: "destructive",
          onPress: async () => {
            try {
              const res = await importLocalBackup();
              if (res.cancelled) return;
              if (res.ok) {
                Alert.alert("Listo", res.message || "Datos importados.");
              } else {
                Alert.alert("Error", res.message || "Archivo inválido.");
              }
            } catch {
              Alert.alert("Error", "No se pudo leer el archivo seleccionado.");
            }
          },
        },
      ],
    );
  };

  // Formato legible para guardar en el store (YYYY-MM-DD)
  const formattedDate = targetDate.toISOString().slice(0, 10);

  const [openHabitsSection, setOpenHabitsSection] = useState(true);
  const [openFinanceSection, setOpenFinanceSection] = useState(false);

  const [stepsInput, setStepsInput] = useState(String(stepsTarget));
  const [expandedGoalId, setExpandedGoalId] = useState<string | null>(null);

  const [goalModal, setGoalModal] = useState<{
    open: boolean;
    id?: string;
    title: string;
    color: string;
  }>({ open: false, title: "", color: GOAL_COLORS[0] });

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
      style={commonStyles.screen}
      contentContainerStyle={commonStyles.content}
    >
      <View style={commonStyles.header}>
        <View>
          <Text style={commonStyles.kicker}>NEMI</Text>
          <Text style={commonStyles.screenTitle}>{t.configTitle}</Text>
        </View>
      </View>

      {/* --- SELECTOR DE IDIOMA (BENTO NEGRO CON CALOR + GLOSS) --- */}
      <View style={commonStyles.bentoDark}>
        <ImageBackground
          source={require("@/assets/images/heatline.jpg")}
          resizeMode="cover"
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            opacity: 0.72,
          }}
        />
        {/* Velo oscuro / ahumado para que el texto blanco siempre resalte */}
        <View
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: "rgba(10, 10, 13, 0.42)",
          }}
        />

        {/* Contenido */}
        <View style={commonStyles.rowBetween}>
          <View>
            <Text
              style={{
                fontSize: 10,
                fontWeight: "700",
                letterSpacing: 1.4,
                textTransform: "uppercase",
                color: "rgba(255, 255, 255, 0.65)",
                marginBottom: 4,
              }}
            >
              PREFERENCIAS
            </Text>
            <Text style={commonStyles.sectionTitleOnDark}>{t.language}</Text>
          </View>

          <View
            style={{
              flexDirection: "row",
              columnGap: 6,
              backgroundColor: "rgba(255, 255, 255, 0.14)",
              padding: 4,
              borderRadius: 999,
              borderWidth: 1,
              borderColor: "rgba(255, 255, 255, 0.22)",
            }}
          >
            {(["es", "en"] as const).map((l) => {
              const active = lang === l;
              return (
                <TouchableOpacity
                  key={l}
                  onPress={() => setLang(l)}
                  style={{
                    paddingHorizontal: 14,
                    paddingVertical: 7,
                    borderRadius: 999,
                    backgroundColor: active ? "#FFFFFF" : "transparent",
                  }}
                >
                  <Text
                    style={{
                      fontSize: 12,
                      fontWeight: active ? "800" : "600",
                      color: active ? "#0A0A0D" : "rgba(255, 255, 255, 0.85)",
                    }}
                  >
                    {l === "es" ? "ES" : "EN"}
                  </Text>
                </TouchableOpacity>
              );
            })}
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
            <ChevronUp size={22} color={THEME.white} />
          ) : (
            <ChevronDown size={22} color={THEME.textSecondary} />
          )}
        </TouchableOpacity>

        {openHabitsSection && (
          <View style={styles.accordionBody}>
            {/* --- META DE PASOS --- */}
            <View style={styles.innerBlock}>
              <Text style={commonStyles.sectionTitle}>{t.dailyStepsGoal}</Text>
              <View
                style={[commonStyles.row, { marginTop: 10, columnGap: 10 }]}
              >
                <TextInput
                  style={[commonStyles.input, { flex: 1, marginBottom: 0 }]}
                  keyboardType="numeric"
                  value={stepsInput}
                  onChangeText={setStepsInput}
                  placeholder="6000"
                  placeholderTextColor={THEME.placeholder}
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
                  setGoalModal({ open: true, title: "", color: GOAL_COLORS[0] })
                }
              >
                <Plus size={15} color={THEME.white} />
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
                        <Text style={styles.itemTitle}>
                          {g.title} ({g.subGoals.length})
                        </Text>
                        <Text style={styles.hintText}>
                          {isOpen ? t.hideSubgoals : t.tapToSeeSubgoals}
                        </Text>
                      </View>
                      <View style={styles.actions}>
                        <TouchableOpacity
                          onPress={() =>
                            setGoalModal({
                              open: true,
                              id: g.id,
                              title: g.title,
                              color: g.color,
                            })
                          }
                        >
                          <Pencil size={17} color={THEME.textSecondary} />
                        </TouchableOpacity>
                        <TouchableOpacity
                          onPress={() =>
                            confirmDelete(g.title, () => deleteGoal(g.id))
                          }
                        >
                          <Trash2 size={17} color={THEME.danger} />
                        </TouchableOpacity>
                        {isOpen ? (
                          <ChevronUp size={18} color={THEME.white} />
                        ) : (
                          <ChevronDown size={18} color={THEME.textMuted} />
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
                                <Pencil size={16} color={THEME.textSecondary} />
                              </TouchableOpacity>
                              <TouchableOpacity
                                onPress={() =>
                                  confirmDelete(s.title, () =>
                                    deleteSubGoal(g.id, s.id),
                                  )
                                }
                              >
                                <Trash2 size={16} color={THEME.danger} />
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
                          <Plus size={14} color={THEME.heatYellow} />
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
            <ChevronUp size={22} color={THEME.white} />
          ) : (
            <ChevronDown size={22} color={THEME.textSecondary} />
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
                <Plus size={15} color={THEME.white} />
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
                      <Text style={styles.itemTitle}>{a.name}</Text>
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
                        <Pencil size={17} color={THEME.textSecondary} />
                      </TouchableOpacity>
                      <TouchableOpacity
                        onPress={() =>
                          confirmDelete(a.name, () => deleteAccount(a.id))
                        }
                      >
                        <Trash2 size={17} color={THEME.danger} />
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
                <Plus size={15} color={THEME.white} />
                <Text style={commonStyles.addBtnText}>{t.category}</Text>
              </TouchableOpacity>
            </View>

            {categories.map((c) => (
              <View key={c.id} style={styles.catRow}>
                <View style={{ flex: 1 }}>
                  <Text
                    style={[
                      styles.itemTitle,
                      !c.active && { color: THEME.textMuted },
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
                    trackColor={{
                      false: "rgba(255,255,255,0.12)",
                      true: THEME.white,
                    }}
                    thumbColor={c.active ? THEME.black : THEME.textSecondary}
                  />
                  <TouchableOpacity
                    onPress={() =>
                      confirmDelete(c.name, () => deleteCategory(c.id))
                    }
                  >
                    <Trash2 size={16} color={THEME.danger} />
                  </TouchableOpacity>
                </View>
              </View>
            ))}
          </View>
        )}
      </View>

      <View style={commonStyles.sectionCard}>
        <Text style={commonStyles.sectionTitle}>Respaldo local</Text>
        <Text
          style={{
            fontSize: 13,
            color: "#6B7280",
            marginTop: 4,
            marginBottom: 14,
          }}
        >
          Descarga tus datos en un archivo .json o importa un respaldo previo
          para poblar la app.
        </Text>

        <View style={{ flexDirection: "row", gap: 10 }}>
          <TouchableOpacity
            style={{
              flex: 1,
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "center",
              gap: 6,
              backgroundColor: "#0B0B0D",
              paddingVertical: 12,
              borderRadius: 12,
            }}
            onPress={handleExport}
          >
            <Download size={16} color="#FFB703" />
            <Text style={{ color: "#FFFFFF", fontWeight: "700", fontSize: 13 }}>
              Exportar
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={{
              flex: 1,
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "center",
              gap: 6,
              backgroundColor: "#F6F6F8",
              borderWidth: 1,
              borderColor: "#ECEEF2",
              paddingVertical: 12,
              borderRadius: 12,
            }}
            onPress={handleImport}
          >
            <Upload size={16} color="#0B0B0D" />
            <Text style={{ color: "#0B0B0D", fontWeight: "700", fontSize: 13 }}>
              Importar
            </Text>
          </TouchableOpacity>
        </View>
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
                  setGoalModal({
                    open: false,
                    title: "",
                    color: GOAL_COLORS[0],
                  })
                }
              >
                <X size={20} color={THEME.textSecondary} />
              </TouchableOpacity>
            </View>
            <TextInput
              style={commonStyles.input}
              placeholder={t.goalPlaceholder}
              placeholderTextColor={THEME.placeholder}
              value={goalModal.title}
              onChangeText={(title) => setGoalModal((m) => ({ ...m, title }))}
            />
            <Text style={commonStyles.label}>{t.color}</Text>
            <View style={styles.colorRow}>
              {GOAL_COLORS.map((c) => (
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
                setGoalModal({
                  open: false,
                  title: "",
                  color: GOAL_COLORS[0],
                });
              }}
            >
              <Text style={commonStyles.primaryBtnText}>{t.saveGoal}</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* --- MODAL SUBMETA --- */}
      <Modal visible={subModal.open} transparent animationType="fade">
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          style={commonStyles.modalBackdrop}
        >
          <View style={[commonStyles.modalCard, { maxHeight: "90%" }]}>
            <ScrollView
              keyboardShouldPersistTaps="handled"
              showsVerticalScrollIndicator={false}
            >
              <View style={commonStyles.sectionHeader}>
                <Text style={commonStyles.sectionTitle}>
                  {subModal.subId ? t.editSubgoal : t.newSubgoal}
                </Text>
                <TouchableOpacity
                  onPress={() => {
                    setActiveDateField(null);
                    setSubModal((m) => ({ ...m, open: false }));
                  }}
                >
                  <X size={20} color={THEME.textSecondary} />
                </TouchableOpacity>
              </View>

              <TextInput
                style={commonStyles.input}
                placeholderTextColor={THEME.placeholder}
                placeholder={t.subgoalPlaceholder}
                value={subModal.title}
                onChangeText={(title) => setSubModal((m) => ({ ...m, title }))}
              />

              <Text style={commonStyles.label}>{t.frequency}</Text>
              <View style={styles.freqRow}>
                {(
                  [
                    { key: "daily", label: t.freqDaily, unit: t.unitDays },
                    {
                      key: "weekly",
                      label: t.freqWeekly,
                      unit: t.unitSessions,
                    },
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
                          style={[
                            styles.dayPill,
                            active && styles.dayPillActive,
                          ]}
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

              {/* --- Rango de fechas con selector nativo --- */}
              <Text style={commonStyles.label}>{t.dateRangeLabel}</Text>
              <View style={[commonStyles.row, { columnGap: 10 }]}>
                <TouchableOpacity
                  style={[
                    commonStyles.input,
                    {
                      flex: 1,
                      flexDirection: "row",
                      alignItems: "center",
                      columnGap: 6,
                    },
                  ]}
                  activeOpacity={0.8}
                  onPress={() =>
                    setActiveDateField((prev) =>
                      prev === "startDate" ? null : "startDate",
                    )
                  }
                >
                  <Calendar size={15} color={THEME.textSecondary} />
                  <Text
                    style={{
                      color: subModal.startDate
                        ? THEME.text
                        : THEME.placeholder,
                      fontSize: 14,
                    }}
                    numberOfLines={1}
                  >
                    {subModal.startDate || t.startDatePlaceholder}
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[
                    commonStyles.input,
                    {
                      flex: 1,
                      flexDirection: "row",
                      alignItems: "center",
                      columnGap: 6,
                    },
                  ]}
                  activeOpacity={0.8}
                  onPress={() =>
                    setActiveDateField((prev) =>
                      prev === "endDate" ? null : "endDate",
                    )
                  }
                >
                  <Calendar size={15} color={THEME.textSecondary} />
                  <Text
                    style={{
                      color: subModal.endDate ? THEME.text : THEME.placeholder,
                      fontSize: 14,
                    }}
                    numberOfLines={1}
                  >
                    {subModal.endDate || t.endDatePlaceholder}
                  </Text>
                </TouchableOpacity>
              </View>

              {activeDateField && (
                <DateTimePicker
                  value={parseLocalDate(subModal[activeDateField])}
                  mode="date"
                  display={Platform.OS === "ios" ? "spinner" : "default"}
                  onChange={handleDateChange}
                  minimumDate={
                    activeDateField === "endDate" && subModal.startDate
                      ? parseLocalDate(subModal.startDate)
                      : undefined
                  }
                />
              )}

              <View style={styles.previewBox}>
                <Text style={styles.previewText}>
                  {t.autoTargetPreview}{" "}
                  <Text style={{ fontWeight: "800", color: THEME.heatYellow }}>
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
                      subModal.frequency === "weekly"
                        ? subModal.daysOfWeek
                        : [],
                    startDate: subModal.startDate,
                    endDate: subModal.endDate,
                  };

                  if (subModal.subId) {
                    updateSubGoal(subModal.goalId, subModal.subId, payload);
                  } else {
                    addSubGoal(subModal.goalId, { ...payload, current: 0 });
                  }
                  setActiveDateField(null);
                  setSubModal((m) => ({ ...m, open: false }));
                }}
              >
                <Text style={commonStyles.primaryBtnText}>{t.saveSubgoal}</Text>
              </TouchableOpacity>
            </ScrollView>
          </View>
        </KeyboardAvoidingView>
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
                <X size={20} color={THEME.textSecondary} />
              </TouchableOpacity>
            </View>
            <TextInput
              style={commonStyles.input}
              placeholderTextColor={THEME.placeholder}
              placeholder={t.accountNamePlaceholder}
              value={accModal.name}
              onChangeText={(name) => setAccModal((m) => ({ ...m, name }))}
            />
            <TextInput
              style={commonStyles.input}
              placeholder={t.balancePlaceholder}
              placeholderTextColor={THEME.placeholder}
              keyboardType="numeric"
              value={accModal.balance}
              onChangeText={(balance) =>
                setAccModal((m) => ({ ...m, balance }))
              }
            />
            <View style={[commonStyles.row, { columnGap: 10 }]}>
              <TextInput
                style={[commonStyles.input, { flex: 1 }]}
                placeholder={t.annualRatePlaceholder}
                placeholderTextColor={THEME.placeholder}
                keyboardType="numeric"
                value={accModal.annualRatePct}
                onChangeText={(annualRatePct) =>
                  setAccModal((m) => ({ ...m, annualRatePct }))
                }
              />
              <TextInput
                style={[commonStyles.input, { flex: 1 }]}
                placeholder={t.capPlaceholder}
                placeholderTextColor={THEME.placeholder}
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
                <X size={20} color={THEME.textSecondary} />
              </TouchableOpacity>
            </View>
            <TextInput
              style={commonStyles.input}
              placeholder={t.categoryPlaceholder}
              placeholderTextColor={THEME.placeholder}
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
