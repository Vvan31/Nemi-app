import { MetasTrendsModal } from "@/components/MetasTrendsModal";
import { COLORS, metasStyles } from "@/styles/metas";
import { useRouter } from "expo-router";
import { ArrowRight, BarChart3, Minus, Plus, X } from "lucide-react-native";
import { useState } from "react";
import {
  ImageBackground,
  Modal,
  ScrollView,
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

  const [trendsOpen, setTrendsOpen] = useState(false);

  return (
    <ImageBackground
      source={require("@/assets/images/heat-bg.jpeg")}
      style={metasStyles.container}
      imageStyle={metasStyles.bgImage}
      resizeMode="cover"
    >
      <View style={metasStyles.bgOverlay} />

      <ScrollView
        contentContainerStyle={metasStyles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
          <View
                style={{
                  flexDirection: "row",
                  justifyContent: "space-between",
                  alignItems: "center",
                  marginBottom: 4,
                }}
              >
                <Text style={metasStyles.header}>Goals</Text>
                <TouchableOpacity
                  onPress={() => setTrendsOpen(true)}
                  style={{
                    flexDirection: "row",
                    alignItems: "center",
                    gap: 6,
                    backgroundColor: "#0B0B0D",
                    paddingHorizontal: 12,
                    paddingVertical: 8,
                    borderRadius: 999,
                  }}
                >
                  <BarChart3 size={15} color="#FFB703" />
                  <Text style={{ color: "#FFFFFF", fontSize: 12, fontWeight: "700" }}>
                    Trends
                  </Text>
                </TouchableOpacity>
              </View>


        {/* <View style={metasStyles.headerRow}>
    
            <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
              <TouchableOpacity
                onPress={() => setTrendsOpen(true)}
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  gap: 5,
                  backgroundColor: "#FFFFFF",
                  paddingHorizontal: 10,
                  paddingVertical: 6,
                  borderRadius: 999,
                }}
              >
                <BarChart3 size={14} color="#0B0B0D" />
                <Text style={{ fontSize: 11, fontWeight: "800", color: "#0B0B0D" }}>
                  Trends
                </Text>
              </TouchableOpacity>

            <View style={metasStyles.badge}>
              <Text style={metasStyles.badgeText}>{goals.length} / 8</Text>
            </View>
          </View>
         
        </View> */}



        {/* Grid or Empty State */}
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
              activeOpacity={0.85}
            >
              <Text style={metasStyles.goConfigText}>Ir a Config</Text>
              <ArrowRight size={16} color={COLORS.accent} />
            </TouchableOpacity>
          </View>
        ) : (
          <>
            <Text style={metasStyles.sectionLabel}>Tus metas</Text>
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
                    <View style={metasStyles.goalFooterPill}>
                      <Text style={metasStyles.goalSubCount}>
                        {g.subGoals.length} / 8 submetas
                      </Text>
                    </View>
                  </TouchableOpacity>
                );
              })}
            </View>
          </>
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
            <View style={metasStyles.modalHandle} />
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
                    hitSlop={8}
                  >
                    <X size={18} color={COLORS.ink} />
                  </TouchableOpacity>
                </View>

                <ScrollView
                  contentContainerStyle={metasStyles.subList}
                  showsVerticalScrollIndicator={false}
                >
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
                                <Minus size={16} color={COLORS.ink} />
                              </TouchableOpacity>
                              <TouchableOpacity
                                style={[
                                  metasStyles.stepBtn,
                                  metasStyles.stepBtnPlus,
                                  { backgroundColor: selectedGoal.color },
                                ]}
                                onPress={() =>
                                  incrementSubGoal(selectedGoal.id, s.id, 1)
                                }
                              >
                                <Plus size={16} color={COLORS.white} />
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
      <MetasTrendsModal
        visible={trendsOpen}
        onClose={() => setTrendsOpen(false)}
      />
    </ImageBackground>
  );
}