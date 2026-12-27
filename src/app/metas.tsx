import { metasStyles } from "@/styles/metas";
import { useRouter } from "expo-router";
import { ArrowRight, Minus, Plus, X } from "lucide-react-native";
import { useState } from "react";
import { Modal, ScrollView, Text, TouchableOpacity, View } from "react-native";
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
    <View style={metasStyles.container}>
      <ScrollView contentContainerStyle={metasStyles.content}>
        <Text style={metasStyles.header}>Metas 8×8</Text>
        <Text style={metasStyles.subtitle}>
          Toca una meta para registrar avances en sus mini objetivos.
        </Text>

        {goals.length === 0 ? (
          <View style={metasStyles.emptyCard}>
            <Text style={metasStyles.emptyTitle}>Aún no tienes metas</Text>
            <Text style={metasStyles.emptyText}>
              Crea tu primera meta primaria y sus submetas en la pestaña de
              Config.
            </Text>
            <TouchableOpacity
              style={metasStyles.goConfigBtn}
              onPress={() => router.push("/config")}
            >
              <Text style={metasStyles.goConfigText}>Ir a Config</Text>
              <ArrowRight size={16} color="#FFFFFF" />
            </TouchableOpacity>
          </View>
        ) : (
          <View style={metasStyles.grid}>
            {goals.map((g) => {
              const progress = getGoalProgress(g.id);
              return (
                <TouchableOpacity
                  key={g.id}
                  style={metasStyles.goalCard}
                  activeOpacity={0.85}
                  onPress={() => setSelectedGoalId(g.id)}
                >
                  <ProgressRing progress={progress} color={g.color} />
                  <Text style={metasStyles.goalTitle} numberOfLines={2}>
                    {g.title}
                  </Text>
                  <Text style={metasStyles.goalSubCount}>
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
        <View style={metasStyles.modalBackdrop}>
          <View style={metasStyles.modalSheet}>
            {selectedGoal && (
              <>
                <View style={metasStyles.modalHeader}>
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
                        metasStyles.colorDot,
                        { backgroundColor: selectedGoal.color },
                      ]}
                    />
                    <View style={{ flex: 1 }}>
                      <Text style={metasStyles.modalTitle} numberOfLines={1}>
                        {selectedGoal.title}
                      </Text>
                      <Text style={metasStyles.modalPct}>
                        Promedio actual: {selectedProgress}%
                      </Text>
                    </View>
                  </View>
                  <TouchableOpacity
                    style={metasStyles.closeBtn}
                    onPress={() => setSelectedGoalId(null)}
                  >
                    <X size={20} color="#374151" />
                  </TouchableOpacity>
                </View>

                <ScrollView contentContainerStyle={metasStyles.subList}>
                  {selectedGoal.subGoals.length === 0 ? (
                    <Text style={metasStyles.emptySubText}>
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
                        <View key={s.id} style={metasStyles.subCard}>
                          <View style={metasStyles.subTopRow}>
                            <View style={{ flex: 1, paddingRight: 8 }}>
                              <Text style={metasStyles.subTitle}>
                                {s.title}
                              </Text>
                              <Text style={metasStyles.subMeta}>
                                {s.current} / {s.target} {s.unit} · {pct}%
                              </Text>
                            </View>

                            <View style={metasStyles.counterRow}>
                              <TouchableOpacity
                                style={metasStyles.stepBtn}
                                onPress={() =>
                                  decrementSubGoal(selectedGoal.id, s.id, 1)
                                }
                              >
                                <Minus size={16} color="#374151" />
                              </TouchableOpacity>
                              <TouchableOpacity
                                style={[
                                  metasStyles.stepBtn,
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
                          <View style={metasStyles.barTrack}>
                            <View
                              style={[
                                metasStyles.barFill,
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
