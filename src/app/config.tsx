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
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useFinanceStore } from "../store/useFinanceStore";
import {
  calculateAutoTarget,
  getTodayKey,
  useNemiStore,
} from "../store/useNemiStore";
import { TransactionType } from "../types/finance";
import { SubGoalFrequency } from "../types/goals";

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

  const typeLabel = (t: TransactionType) =>
    t === "expense" ? "Gasto" : t === "income" ? "Ingreso" : "Ahorro";

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.header}>Configuración</Text>

      {/* ======================================================= */}
      {/* DROPDOWN 1: HÁBITOS Y METAS                             */}
      {/* ======================================================= */}
      <View style={styles.sectionCard}>
        <TouchableOpacity
          style={styles.accordionHeader}
          activeOpacity={0.7}
          onPress={() => setOpenHabitsSection((v) => !v)}
        >
          <Text style={styles.accordionTitle}>Hábitos y Metas</Text>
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
              <Text style={styles.sectionTitle}>Meta diaria de pasos</Text>
              <View style={[styles.row, { marginTop: 8 }]}>
                <TextInput
                  style={[styles.input, { flex: 1, marginBottom: 0 }]}
                  keyboardType="numeric"
                  value={stepsInput}
                  onChangeText={setStepsInput}
                  placeholder="6000"
                />
                <TouchableOpacity style={styles.primaryBtn} onPress={saveSteps}>
                  <Text style={styles.primaryBtnText}>Guardar</Text>
                </TouchableOpacity>
              </View>
            </View>

            {/* --- METAS PRIMARIAS Y SUBMETAS --- */}
            <View style={styles.divider} />
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>
                Metas 8×8 ({goals.length}/8)
              </Text>
              <TouchableOpacity
                style={styles.addBtn}
                onPress={() =>
                  setGoalModal({ open: true, title: "", color: COLORS[0] })
                }
              >
                <Plus size={16} color="#fff" />
                <Text style={styles.addBtnText}>Meta</Text>
              </TouchableOpacity>
            </View>

            {goals.length === 0 ? (
              <Text style={styles.emptyText}>
                Crea tu primera meta primaria (ej. Ser saludable).
              </Text>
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
                          {isOpen
                            ? "Ocultar submetas"
                            : "Toca para ver / agregar submetas"}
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
                              unit: "veces",
                              frequency: "monthly",
                              daysOfWeek: [1, 3, 5],
                              startDate: defaultStart,
                              endDate: "2027-09-30",
                            })
                          }
                        >
                          <Plus size={14} color="#3B82F6" />
                          <Text style={styles.addSubText}>Agregar submeta</Text>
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
      <View style={styles.sectionCard}>
        <TouchableOpacity
          style={styles.accordionHeader}
          activeOpacity={0.7}
          onPress={() => setOpenFinanceSection((v) => !v)}
        >
          <Text style={styles.accordionTitle}>Finanzas</Text>
          {openFinanceSection ? (
            <ChevronUp size={22} color="#111827" />
          ) : (
            <ChevronDown size={22} color="#111827" />
          )}
        </TouchableOpacity>

        {openFinanceSection && (
          <View style={styles.accordionBody}>
            {/* --- CUENTAS DE AHORRO / INVERSIÓN --- */}
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>
                Cuentas de ahorro ({accounts.length})
              </Text>
              <TouchableOpacity
                style={styles.addBtn}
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
                <Text style={styles.addBtnText}>Cuenta</Text>
              </TouchableOpacity>
            </View>

            {accounts.length === 0 ? (
              <Text style={styles.emptyText}>
                Agrega tus cuentas (ej. Nu 15% con tope de $25,000 o CETES).
              </Text>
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
                        % anual
                        {a.capAmount
                          ? ` (tope $${a.capAmount.toLocaleString("es-MX")})`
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
            <View style={styles.divider} />
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>
                Categorías ({categories.length})
              </Text>
              <TouchableOpacity
                style={styles.addBtn}
                onPress={() =>
                  setCatModal({ open: true, name: "", type: "expense" })
                }
              >
                <Plus size={16} color="#fff" />
                <Text style={styles.addBtnText}>Categoría</Text>
              </TouchableOpacity>
            </View>
            <Text style={[styles.hintText, { marginBottom: 8 }]}>
              Activa o desactiva categorías para ocultarlas sin borrarlas (ej.
              Renta).
            </Text>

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
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>
                {goalModal.id ? "Editar meta" : "Nueva meta primaria"}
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
              style={styles.input}
              placeholder="Ej. Ser saludable"
              value={goalModal.title}
              onChangeText={(title) => setGoalModal((m) => ({ ...m, title }))}
            />
            <Text style={styles.label}>Color</Text>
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
              style={styles.primaryBtn}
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
              <Text style={styles.primaryBtnText}>Guardar meta</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* --- MODAL SUBMETA --- */}
      <Modal visible={subModal.open} transparent animationType="fade">
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>
                {subModal.subId ? "Editar submeta" : "Nueva submeta"}
              </Text>
              <TouchableOpacity
                onPress={() => setSubModal((m) => ({ ...m, open: false }))}
              >
                <X size={20} color="#6B7280" />
              </TouchableOpacity>
            </View>

            <TextInput
              style={styles.input}
              placeholder="Ej. Ir al nutriólogo / Caminar 6,000 pasos"
              value={subModal.title}
              onChangeText={(title) => setSubModal((m) => ({ ...m, title }))}
            />

            <Text style={styles.label}>Frecuencia</Text>
            <View style={styles.freqRow}>
              {(
                [
                  { key: "daily", label: "Diario", unit: "días" },
                  { key: "weekly", label: "Semanal", unit: "sesiones" },
                  { key: "monthly", label: "Mensual", unit: "veces" },
                  { key: "yearly", label: "Anual", unit: "veces" },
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
                <Text style={styles.label}>¿Qué días aparece en Hoy?</Text>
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
              <Text style={styles.infoNote}>
                Aparecerá en Hoy desde el 1.° de cada mes y se quedará pendiente
                hasta que la marques.
              </Text>
            )}
            {subModal.frequency === "yearly" && (
              <Text style={styles.infoNote}>
                Aparecerá en Hoy como pendiente durante todo el año hasta que la
                marques.
              </Text>
            )}

            <Text style={styles.label}>Rango de fechas (AAAA-MM-DD)</Text>
            <View style={styles.row}>
              <TextInput
                style={[styles.input, { flex: 1 }]}
                placeholder="Inicio"
                value={subModal.startDate}
                onChangeText={(startDate) =>
                  setSubModal((m) => ({ ...m, startDate }))
                }
              />
              <TextInput
                style={[styles.input, { flex: 1 }]}
                placeholder="Fin"
                value={subModal.endDate}
                onChangeText={(endDate) =>
                  setSubModal((m) => ({ ...m, endDate }))
                }
              />
            </View>

            <View style={styles.previewBox}>
              <Text style={styles.previewText}>
                Meta calculada automáticamente:{" "}
                <Text style={{ fontWeight: "800", color: "#1D4ED8" }}>
                  0 / {computedTarget} {subModal.unit}
                </Text>
              </Text>
            </View>

            <TouchableOpacity
              style={styles.primaryBtn}
              onPress={() => {
                if (!subModal.title.trim()) return;
                const payload = {
                  title: subModal.title.trim(),
                  target: computedTarget,
                  unit: subModal.unit.trim() || "veces",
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
              <Text style={styles.primaryBtnText}>Guardar submeta</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* --- MODAL CUENTA DE AHORRO --- */}
      <Modal visible={accModal.open} transparent animationType="fade">
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>
                {accModal.id ? "Editar cuenta" : "Nueva cuenta de ahorro"}
              </Text>
              <TouchableOpacity
                onPress={() => setAccModal((m) => ({ ...m, open: false }))}
              >
                <X size={20} color="#6B7280" />
              </TouchableOpacity>
            </View>
            <TextInput
              style={styles.input}
              placeholder="Nombre (ej. Nu Cajita, CETES, GBM)"
              value={accModal.name}
              onChangeText={(name) => setAccModal((m) => ({ ...m, name }))}
            />
            <TextInput
              style={styles.input}
              placeholder="Saldo actual (MXN)"
              keyboardType="numeric"
              value={accModal.balance}
              onChangeText={(balance) =>
                setAccModal((m) => ({ ...m, balance }))
              }
            />
            <View style={styles.row}>
              <TextInput
                style={[styles.input, { flex: 1 }]}
                placeholder="Tasa anual % (ej. 15)"
                keyboardType="numeric"
                value={accModal.annualRatePct}
                onChangeText={(annualRatePct) =>
                  setAccModal((m) => ({ ...m, annualRatePct }))
                }
              />
              <TextInput
                style={[styles.input, { flex: 1 }]}
                placeholder="Tope opcional (ej. 25000)"
                keyboardType="numeric"
                value={accModal.capAmount}
                onChangeText={(capAmount) =>
                  setAccModal((m) => ({ ...m, capAmount }))
                }
              />
            </View>
            <TouchableOpacity
              style={styles.primaryBtn}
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
              <Text style={styles.primaryBtnText}>Guardar cuenta</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* --- MODAL CATEGORÍA DE FINANZAS --- */}
      <Modal visible={catModal.open} transparent animationType="fade">
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Nueva categoría</Text>
              <TouchableOpacity
                onPress={() => setCatModal((m) => ({ ...m, open: false }))}
              >
                <X size={20} color="#6B7280" />
              </TouchableOpacity>
            </View>
            <TextInput
              style={styles.input}
              placeholder="Ej. Gasolina, Freelance, Viajes"
              value={catModal.name}
              onChangeText={(name) => setCatModal((m) => ({ ...m, name }))}
            />
            <Text style={styles.label}>Tipo</Text>
            <View style={styles.freqRow}>
              {(["expense", "income", "saving"] as const).map((t) => (
                <TouchableOpacity
                  key={t}
                  onPress={() => setCatModal((m) => ({ ...m, type: t }))}
                  style={[
                    styles.freqPill,
                    catModal.type === t && styles.freqPillActive,
                  ]}
                >
                  <Text
                    style={[
                      styles.freqText,
                      catModal.type === t && styles.freqTextActive,
                    ]}
                  >
                    {typeLabel(t)}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
            <TouchableOpacity
              style={styles.primaryBtn}
              onPress={() => {
                if (!catModal.name.trim()) return;
                addCategory(catModal.name, catModal.type);
                setCatModal({ open: false, name: "", type: "expense" });
              }}
            >
              <Text style={styles.primaryBtnText}>Guardar categoría</Text>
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
  header: { fontSize: 28, fontWeight: "700", color: "#111827", marginTop: 8 },
  sectionCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: "#E5E7EB",
  },
  accordionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  accordionTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#111827",
  },
  accordionBody: {
    marginTop: 14,
  },
  innerBlock: {
    marginBottom: 4,
  },
  divider: {
    height: 1,
    backgroundColor: "#E5E7EB",
    marginVertical: 14,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  sectionTitle: { fontSize: 16, fontWeight: "700", color: "#111827" },
  row: { flexDirection: "row", gap: 10, alignItems: "center" },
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
  primaryBtn: {
    backgroundColor: "#111827",
    paddingVertical: 11,
    paddingHorizontal: 16,
    borderRadius: 10,
    alignItems: "center",
  },
  primaryBtnText: { color: "#FFFFFF", fontWeight: "600", fontSize: 14 },
  addBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: "#3B82F6",
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 8,
  },
  addBtnText: { color: "#FFFFFF", fontWeight: "600", fontSize: 13 },
  emptyText: { color: "#9CA3AF", fontSize: 14, fontStyle: "italic" },
  hintText: { fontSize: 12, color: "#6B7280" },
  itemTitle: { fontSize: 15, color: "#1F2937" },
  actions: { flexDirection: "row", alignItems: "center", gap: 14 },
  goalBox: {
    borderTopWidth: 1,
    borderTopColor: "#F3F4F6",
    paddingVertical: 8,
  },
  goalHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingVertical: 4,
  },
  catRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderTopWidth: 1,
    borderTopColor: "#F3F4F6",
    paddingVertical: 8,
  },
  colorDot: { width: 12, height: 12, borderRadius: 6 },
  subList: { paddingLeft: 22, paddingTop: 8, gap: 8 },
  subItem: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F9FAFB",
    padding: 10,
    borderRadius: 10,
  },
  subTitle: { fontSize: 14, fontWeight: "500", color: "#1F2937" },
  subMeta: { fontSize: 12, color: "#6B7280", marginTop: 2 },
  addSubBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingVertical: 8,
  },
  addSubText: { color: "#3B82F6", fontWeight: "600", fontSize: 13 },
  modalBackdrop: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.45)",
    justifyContent: "center",
    padding: 20,
  },
  modalCard: { backgroundColor: "#FFFFFF", borderRadius: 16, padding: 18 },
  label: { fontSize: 13, fontWeight: "600", color: "#374151", marginBottom: 8 },
  colorRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
    marginBottom: 16,
  },
  colorSwatch: { width: 28, height: 28, borderRadius: 14 },
  colorSwatchActive: { borderWidth: 3, borderColor: "#111827" },
  freqRow: { flexDirection: "row", gap: 8, marginBottom: 12 },
  freqPill: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: "#F3F4F6",
    alignItems: "center",
  },
  freqPillActive: { backgroundColor: "#DBEAFE" },
  freqText: { fontSize: 13, color: "#4B5563", fontWeight: "500" },
  freqTextActive: { color: "#1D4ED8", fontWeight: "700" },
  daysRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 6,
    marginBottom: 14,
  },
  dayPill: {
    flex: 1,
    paddingVertical: 9,
    borderRadius: 10,
    backgroundColor: "#F3F4F6",
    alignItems: "center",
  },
  dayPillActive: { backgroundColor: "#3B82F6" },
  dayText: { fontSize: 13, fontWeight: "600", color: "#4B5563" },
  dayTextActive: { color: "#FFFFFF" },
  infoNote: {
    fontSize: 12,
    color: "#4B5563",
    backgroundColor: "#F3F4F6",
    padding: 10,
    borderRadius: 8,
    marginBottom: 12,
  },
  previewBox: {
    backgroundColor: "#EFF6FF",
    padding: 10,
    borderRadius: 10,
    marginBottom: 14,
    alignItems: "center",
  },
  previewText: { fontSize: 13, color: "#1E3A8A" },
});
