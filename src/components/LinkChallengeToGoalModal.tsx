import { COLORS, commonStyles } from "@/styles/common";
import { linkChallengeModalStyles as local } from "@/styles/linkChallengeModal";
import { X } from "lucide-react-native";
import { useState } from "react";
import {
    Modal,
    ScrollView,
    Text,
    TouchableOpacity,
    View,
} from "react-native";
import { useNemiStore } from "../store/useNemiStore";

export interface ChallengeToLink {
  id: string;
  title: string;
  inviteCode?: string;
  frequency: "daily" | "weekly" | "monthly";
  daysOfWeek?: number[]; // ej. [1, 3, 5] para L, M, V
}

interface Props {
  visible: boolean;
  challenge: ChallengeToLink | null;
  onClose: () => void;
  onConfirm: (goalId: string, createdSubGoalId: string) => void;
}

export function LinkChallengeToGoalModal({
  visible,
  challenge,
  onClose,
  onConfirm,
}: Props) {
  const store = useNemiStore() as any;
  const goals: any[] = store.goals || [];
  const addSubGoal = store.addSubGoal; // ajusta al nombre exacto de tu acción en Zustand
  const [selectedGoalId, setSelectedGoalId] = useState<string | null>(null);

  if (!challenge) return null;

  const handleConfirm = () => {
    if (!selectedGoalId) return;

    const newSubGoalId = `sg-shared-${challenge.id}`;
    const newSubGoal = {
      id: newSubGoalId,
      title: challenge.title,
      frequency: challenge.frequency,
      daysOfWeek:
        challenge.frequency === "weekly" ? challenge.daysOfWeek || [] : undefined,
      sharedChallengeId: challenge.id,
      sharedInviteCode: challenge.inviteCode,
    };

    // Agrega la submeta a la meta local elegida por este usuario
    if (addSubGoal) {
      addSubGoal(selectedGoalId, newSubGoal);
    } else {
      // Fallback directo por si usas setState en store
      store.goals = goals.map((g) =>
        g.id === selectedGoalId
          ? { ...g, subGoals: [...(g.subGoals || []), newSubGoal] }
          : g,
      );
    }

    onConfirm(selectedGoalId, newSubGoalId);
    setSelectedGoalId(null);
    onClose();
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <View style={commonStyles.modalBackdrop}>
        <View style={commonStyles.modalCard}>
          <View style={commonStyles.sectionHeader}>
            <Text style={commonStyles.sectionTitle}>Ligar a una de tus metas</Text>
            <TouchableOpacity onPress={onClose} hitSlop={8}>
              <X size={20} color={COLORS.textSecondary} />
            </TouchableOpacity>
          </View>

          <Text style={local.subtitle}>
            Elige a qué meta personal quieres conectar "{challenge.title}". Se
            mostrará como una submeta normal y tu progreso se sincronizará con
            el reto.
          </Text>

          <ScrollView style={local.goalList}>
            {goals.length === 0 ? (
              <Text style={local.emptyText}>
                Primero crea una meta en la pestaña de Metas para poder ligarla.
              </Text>
            ) : (
              goals.map((g) => {
                const active = selectedGoalId === g.id;
                return (
                  <TouchableOpacity
                    key={g.id}
                    style={[local.goalItem, active && local.goalItemActive]}
                    onPress={() => setSelectedGoalId(g.id)}
                    activeOpacity={0.85}
                  >
                    <View
                      style={[
                        local.colorDot,
                        { backgroundColor: g.color || "#0B0B0D" },
                      ]}
                    />
                    <Text style={local.goalTitle} numberOfLines={1}>
                      {g.title}
                    </Text>
                  </TouchableOpacity>
                );
              })
            )}
          </ScrollView>

          <TouchableOpacity
            style={[
              commonStyles.primaryBtn,
              !selectedGoalId && { opacity: 0.5 },
            ]}
            onPress={handleConfirm}
            disabled={!selectedGoalId}
          >
            <Text style={commonStyles.primaryBtnText}>
              Ligar y guardar submeta
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}