import { COLORS, metasStyles } from "@/styles/metas";
import { useRouter } from "expo-router";
import { ArrowRight } from "lucide-react-native";
import { useState } from "react";
import { useT } from "../i18n";

import { GoalSubGoalsModal } from "@/components/GoalSubGoalsModal";
import {
  ImageBackground,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { ProgressRing } from "../components/ProgressRing";
import { useNemiStore } from "../store/useNemiStore";
export default function MetasScreen() {
  const router = useRouter();
  const { goals, getGoalProgress } = useNemiStore();
  const [selectedGoalId, setSelectedGoalId] = useState<string | null>(null);
  const { t } = useT();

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
        </View>

        {/* Grid or Empty State */}
        {goals.length === 0 ? (
          <View style={metasStyles.emptyCard}>
            <Text style={metasStyles.emptyTitle}>Aún no tienes metas</Text>
            <Text style={metasStyles.emptyText}>{t.emptycreatenewgoal}</Text>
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
            <Text style={metasStyles.sectionLabel}>{t.yourGoals}</Text>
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
                        {g.subGoals.length} {t.subgoalstext}
                      </Text>
                    </View>
                  </TouchableOpacity>
                );
              })}
            </View>
          </>
        )}
      </ScrollView>

      {/* --- ÚNICO MODAL: Solo los GitHubGrid de las submetas de la meta seleccionada --- */}
      <GoalSubGoalsModal
        visible={selectedGoalId !== null}
        goalId={selectedGoalId}
        onClose={() => setSelectedGoalId(null)}
      />
    </ImageBackground>
  );
}
