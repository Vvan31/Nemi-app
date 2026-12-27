import { useRouter } from "expo-router";
import { ArrowRight, Minus, Plus, X } from "lucide-react-native";
import { useState } from "react";
import {
    Modal,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";
import { ProgressRing } from "../components/ProgressRing";
import { useNemiStore } from "../store/useNemiStore";

export default function MetasScreen() {
  const router = useRouter();
  const { goals, getGoalProgress, incrementSubGoal, decrementSubGoal } =
    useNemiStore();
  const [selectedGoalId, setSelectedGoalId] = useState<string | null>(null);

  const selectedGoal = goals.find((g) => g.id === selectedGoalId) || null;
  const selectedProgress = selectedGoal ? getGoalProgress(selectedGoal.id) : 0;

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.header}>Metas 8×8</Text>
        <Text style={styles.subtitle}>
          Toca una meta para registrar avances en sus mini objetivos.
        </Text>

        {goals.length === 0 ? (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyTitle}>Aún no tienes metas</Text>
            <Text style={styles.emptyText}>
              Crea tu primera meta primaria y sus submetas en la pestaña de
              Config.
            </Text>
            <TouchableOpacity
              style={styles.goConfigBtn}
              onPress={() => router.push("/config")}
            >
              <Text style={styles.goConfigText}>Ir a Config</Text>
              <ArrowRight size={16} color="#FFFFFF" />
            </TouchableOpacity>
          </View>
        ) : (
          <View style={styles.grid}>
            {goals.map((g) => {
              const progress = getGoalProgress(g.id);
              return (
                <TouchableOpacity
                  key={g.id}
                  style={styles.goalCard}
                  activeOpacity={0.85}
                  onPress={() => setSelectedGoalId(g.id)}
                >
                  <ProgressRing progress={progress} color={g.color} />
                  <Text style={styles.goalTitle} numberOfLines={2}>
                    {g.title}
                  </Text>
                  <Text style={styles.goalSubCount}>
                    {g.subGoals.length} / 8 submetas
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        )}
      </ScrollView>

      {/* --- MODAL DE DETALLE DE META (con botones +1 / -1) --- */}
      <Modal
        visible={!!selectedGoal}
        animationType="slide"
        transparent
        onRequestClose={() => setSelectedGoalId(null)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalSheet}>
            {selectedGoal && (
              <>
                <View style={styles.modalHeader}>
                  <View
                    style={{
                      flexDirection: "row",
                      alignItems: "center",
                      gap: 10,
                      flex: 1,
                    }}
                  >
                    <View
                      style={[
                        styles.colorDot,
                        { backgroundColor: selectedGoal.color },
                      ]}
                    />
                    <View style={{ flex: 1 }}>
                      <Text style={styles.modalTitle} numberOfLines={1}>
                        {selectedGoal.title}
                      </Text>
                      <Text style={styles.modalPct}>
                        Promedio actual: {selectedProgress}%
                      </Text>
                    </View>
                  </View>
                  <TouchableOpacity
                    style={styles.closeBtn}
                    onPress={() => setSelectedGoalId(null)}
                  >
                    <X size={20} color="#374151" />
                  </TouchableOpacity>
                </View>

                <ScrollView contentContainerStyle={styles.subList}>
                  {selectedGoal.subGoals.length === 0 ? (
                    <Text style={styles.emptySubText}>
                      Esta meta aún no tiene submetas. Agrégalas en la pestaña
                      Config.
                    </Text>
                  ) : (
                    selectedGoal.subGoals.map((s) => {
                      const pct =
                        s.target > 0
                          ? Math.min(
                              100,
                              Math.round((s.current / s.target) * 1000) / 10,
                            )
                          : 0;
                      return (
                        <View key={s.id} style={styles.subCard}>
                          <View style={styles.subTopRow}>
                            <View style={{ flex: 1, paddingRight: 8 }}>
                              <Text style={styles.subTitle}>{s.title}</Text>
                              <Text style={styles.subMeta}>
                                {s.current} / {s.target} {s.unit} · {pct}%
                              </Text>
                            </View>

                            <View style={styles.counterRow}>
                              <TouchableOpacity
                                style={styles.stepBtn}
                                onPress={() =>
                                  decrementSubGoal(selectedGoal.id, s.id, 1)
                                }
                              >
                                <Minus size={16} color="#374151" />
                              </TouchableOpacity>
                              <TouchableOpacity
                                style={[
                                  styles.stepBtn,
                                  { backgroundColor: selectedGoal.color },
                                ]}
                                onPress={() =>
                                  incrementSubGoal(selectedGoal.id, s.id, 1)
                                }
                              >
                                <Plus size={16} color="#FFFFFF" />
                              </TouchableOpacity>
                            </View>
                          </View>

                          {/* Barra de progreso */}
                          <View style={styles.barTrack}>
                            <View
                              style={[
                                styles.barFill,
                                {
                                  width: `${pct}%`,
                                  backgroundColor: selectedGoal.color,
                                },
                              ]}
                            />
                          </View>
                        </View>
                      );
                    })
                  )}
                </ScrollView>
              </>
            )}
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F9FAFB" },
  content: { padding: 16, paddingBottom: 40 },
  header: { fontSize: 28, fontWeight: "700", color: "#111827", marginTop: 8 },
  subtitle: { fontSize: 14, color: "#6B7280", marginTop: 4, marginBottom: 16 },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    gap: 12,
  },
  goalCard: {
    width: "48%",
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 16,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#E5E7EB",
  },
  goalTitle: {
    fontSize: 14,
    fontWeight: "700",
    color: "#111827",
    textAlign: "center",
    marginTop: 10,
  },
  goalSubCount: {
    fontSize: 12,
    color: "#6B7280",
    marginTop: 4,
  },
  emptyCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 24,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#E5E7EB",
    marginTop: 12,
  },
  emptyTitle: { fontSize: 17, fontWeight: "700", color: "#111827" },
  emptyText: {
    fontSize: 14,
    color: "#6B7280",
    textAlign: "center",
    marginTop: 6,
    marginBottom: 16,
  },
  goConfigBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "#111827",
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 10,
  },
  goConfigText: { color: "#FFFFFF", fontWeight: "600", fontSize: 14 },
  modalBackdrop: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.4)",
    justifyContent: "flex-end",
  },
  modalSheet: {
    backgroundColor: "#FFFFFF",
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 20,
    maxHeight: "82%",
  },
  modalHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 16,
  },
  colorDot: { width: 14, height: 14, borderRadius: 7 },
  modalTitle: { fontSize: 19, fontWeight: "700", color: "#111827" },
  modalPct: { fontSize: 13, color: "#6B7280", marginTop: 2 },
  closeBtn: {
    padding: 6,
    backgroundColor: "#F3F4F6",
    borderRadius: 20,
  },
  subList: { gap: 12, paddingBottom: 24 },
  emptySubText: {
    color: "#9CA3AF",
    fontSize: 14,
    fontStyle: "italic",
    textAlign: "center",
    paddingVertical: 20,
  },
  subCard: {
    backgroundColor: "#F9FAFB",
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: "#E5E7EB",
  },
  subTopRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 10,
  },
  subTitle: { fontSize: 15, fontWeight: "600", color: "#1F2937" },
  subMeta: { fontSize: 12, color: "#6B7280", marginTop: 2 },
  counterRow: { flexDirection: "row", gap: 8 },
  stepBtn: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: "#E5E7EB",
    justifyContent: "center",
    alignItems: "center",
  },
  barTrack: {
    height: 6,
    backgroundColor: "#E5E7EB",
    borderRadius: 3,
    overflow: "hidden",
  },
  barFill: {
    height: "100%",
    borderRadius: 3,
  },
});
