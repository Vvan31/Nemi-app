import { AuthModal } from "@/components/AuthModal";
import {
    ChallengeToLink,
    LinkChallengeToGoalModal,
} from "@/components/LinkChallengeToGoalModal";
import {
    createSharedChallenge,
    findChallengeByCode,
    getMyChallengesWithRace,
    joinChallenge,
    MySharedChallenge,
} from "@/services/challenges";
import { supabase } from "@/services/supabase";
import { getTodayKey, useNemiStore } from "@/store/useNemiStore";
import { COLORS, commonStyles } from "@/styles/common";
import { compartidasStyles as local } from "@/styles/compartidas";
import {
    LogOut,
    Plus,
    RefreshCw,
    Share2,
    Trophy,
    UserPlus,
    Users,
    X,
} from "lucide-react-native";
import { useCallback, useEffect, useState } from "react";
import {
    ActivityIndicator,
    Alert,
    Modal,
    RefreshControl,
    ScrollView,
    Share,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";

export default function CompartidasScreen() {
  const store = useNemiStore() as any;
  const localGoals: any[] = store.goals || [];

  const [userId, setUserId] = useState<string | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [authModalOpen, setAuthModalOpen] = useState(false);

  const [challenges, setChallenges] = useState<MySharedChallenge[]>([]);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  // Modal Crear reto (exige elegir una meta local)
  const [createOpen, setCreateOpen] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newFreq, setNewFreq] = useState<"daily" | "weekly" | "monthly">(
    "daily",
  );
  const [selectedGoalId, setSelectedGoalId] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);

  // Modal Unirse por código
  const [joinOpen, setJoinOpen] = useState(false);
  const [codeInput, setCodeInput] = useState("");
  const [foundChallenge, setFoundChallenge] = useState<{
    id: string;
    title: string;
    frequency: string;
  } | null>(null);
  const [searching, setSearching] = useState(false);
  const [joining, setJoining] = useState(false);

  // Modal obligatorio para ligar reto al unirse por código
  const [challengeToLink, setChallengeToLink] =
    useState<ChallengeToLink | null>(null);

  const todayKey = getTodayKey();
  const monthPrefix = todayKey.slice(0, 7);

  // Escuchar sesión de Supabase
  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setUserId(data.session?.user?.id ?? null);
      setAuthLoading(false);
    });

    const { data: listener } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        setUserId(session?.user?.id ?? null);
      },
    );

    return () => listener.subscription.unsubscribe();
  }, []);

  const loadChallenges = useCallback(async () => {
    if (!userId) return;
    setLoading(true);
    try {
      const data = await getMyChallengesWithRace(todayKey, monthPrefix);
      setChallenges(data);
    } catch (err: any) {
      Alert.alert("Error", err?.message || "No se pudieron cargar los retos.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [userId, todayKey, monthPrefix]);

  useEffect(() => {
    if (userId) loadChallenges();
    else setChallenges([]);
  }, [userId, loadChallenges]);

  const handleShareCode = async (ch: MySharedChallenge) => {
    await Share.share({
      message: `Únete a mi reto "${ch.title}" en Nemi con el código: ${ch.inviteCode}`,
    });
  };

  const handleCreate = async () => {
    if (!newTitle.trim()) {
      Alert.alert(
        "Falta el nombre",
        "Escribe un título para la submeta compartida.",
      );
      return;
    }
    if (!selectedGoalId) {
      Alert.alert(
        "Elige una meta",
        "Debes seleccionar a qué meta personal se agregará.",
      );
      return;
    }

    setCreating(true);
    try {
      const localSubGoalId = `sg-shared-${Date.now()}`;

      // 1) Crear el reto en Supabase
      const ch = await createSharedChallenge({
        title: newTitle.trim(),
        frequency: newFreq,
        localSubgoalId: localSubGoalId,
      });

      // 2) Agregarla obligatoriamente como submeta normal en la meta elegida
      const newSubGoal = {
        id: localSubGoalId,
        title: newTitle.trim(),
        frequency: newFreq,
        target: newFreq === "monthly" ? 12 : newFreq === "weekly" ? 52 : 365,
        current: 0,
        completedDates: [],
        sharedChallengeId: ch.id,
        sharedInviteCode: (ch as any).invite_code || (ch as any).inviteCode,
      };

      if (store.addSubGoal) {
        store.addSubGoal(selectedGoalId, newSubGoal);
      } else {
        useNemiStore.setState((state: any) => ({
          goals: state.goals.map((g: any) =>
            g.id === selectedGoalId
              ? { ...g, subGoals: [...(g.subGoals || []), newSubGoal] }
              : g,
          ),
        }));
      }

      setNewTitle("");
      setSelectedGoalId(null);
      setCreateOpen(false);
      await loadChallenges();
    } catch (err: any) {
      Alert.alert("Error al crear", err?.message || "Intenta de nuevo.");
    } finally {
      setCreating(false);
    }
  };

  const handleSearchCode = async () => {
    if (!codeInput.trim()) return;
    setSearching(true);
    setFoundChallenge(null);
    try {
      const found = await findChallengeByCode(codeInput);
      if (!found) {
        Alert.alert(
          "No encontrado",
          "Revisa que el código esté bien escrito (ej. NEMI-4821).",
        );
      } else {
        setFoundChallenge(found);
      }
    } catch (err: any) {
      Alert.alert("Error", err?.message || "No se pudo buscar el código.");
    } finally {
      setSearching(false);
    }
  };

  const handleJoin = async () => {
    if (!foundChallenge) return;
    setJoining(true);
    try {
      const localId = `sg-shared-${Date.now()}`;
      await joinChallenge(foundChallenge.id, localId);

      const toLink: ChallengeToLink = {
        id: foundChallenge.id,
        title: foundChallenge.title,
        inviteCode: codeInput.trim().toUpperCase(),
        frequency: foundChallenge.frequency as "daily" | "weekly" | "monthly",
      };

      setJoinOpen(false);
      setCodeInput("");
      setFoundChallenge(null);
      await loadChallenges();

      // Abrir el modal para que este usuario la agregue a su propia meta
      setChallengeToLink(toLink);
    } catch (err: any) {
      Alert.alert("Error al unirse", err?.message || "Intenta de nuevo.");
    } finally {
      setJoining(false);
    }
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
  };

  if (authLoading) {
    return (
      <View style={local.centerScreen}>
        <ActivityIndicator color={COLORS.black} />
      </View>
    );
  }

  // --- ESTADO SIN SESIÓN ---
  if (!userId) {
    return (
      <View style={local.centerScreen}>
        <View style={local.gateCard}>
          <View style={local.gateIcon}>
            <Users size={28} color="#FFB703" />
          </View>
          <Text style={local.gateTitle}>Metas compartidas</Text>
          <Text style={local.gateSub}>
            Inicia sesión para crear submetas compartidas, unirte con código y
            ver en modo carrera cómo van tus amigos este mes.
          </Text>
          <TouchableOpacity
            style={[commonStyles.primaryBtn, { width: "100%", marginTop: 8 }]}
            onPress={() => setAuthModalOpen(true)}
          >
            <Text style={commonStyles.primaryBtnText}>
              Iniciar sesión o crear cuenta
            </Text>
          </TouchableOpacity>
        </View>

        <AuthModal
          visible={authModalOpen}
          onClose={() => setAuthModalOpen(false)}
          onAuthenticated={loadChallenges}
        />
      </View>
    );
  }

  // --- ESTADO CON SESIÓN: SOLO COMUNIDAD / CARRERA ---
  return (
    <ScrollView
      style={commonStyles.screen}
      contentContainerStyle={[commonStyles.content, { paddingBottom: 100 }]}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={() => {
            setRefreshing(true);
            loadChallenges();
          }}
        />
      }
    >
      {/* Header */}
      <View style={[commonStyles.header, local.headerRow]}>
        <View style={{ flex: 1 }}>
          <Text style={commonStyles.kicker}>COMUNIDAD</Text>
          <Text style={commonStyles.screenTitle}>Metas compartidas</Text>
        </View>
        <TouchableOpacity
          onPress={handleLogout}
          hitSlop={8}
          style={local.iconBtn}
        >
          <LogOut size={18} color={COLORS.textSecondary} />
        </TouchableOpacity>
      </View>

      {/* Acciones principales */}
      <View style={local.actionsRow}>
        <TouchableOpacity
          style={[local.actionBtn, { backgroundColor: "#0B0B0D" }]}
          onPress={() => setCreateOpen(true)}
        >
          <Plus size={16} color="#FFB703" />
          <Text style={[local.actionBtnText, { color: "#FFFFFF" }]}>
            Crear reto
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            local.actionBtn,
            {
              backgroundColor: "#F3F4F6",
              borderWidth: 1,
              borderColor: "#E5E7EB",
            },
          ]}
          onPress={() => setJoinOpen(true)}
        >
          <UserPlus size={16} color="#0B0B0D" />
          <Text style={[local.actionBtnText, { color: "#0B0B0D" }]}>
            Unirme con código
          </Text>
        </TouchableOpacity>
      </View>

      {/* Lista de retos en modo carrera */}
      {loading && challenges.length === 0 ? (
        <ActivityIndicator style={{ marginTop: 32 }} color={COLORS.black} />
      ) : challenges.length === 0 ? (
        <View style={commonStyles.sectionCard}>
          <Text style={commonStyles.emptyText}>
            Aún no tienes retos compartidos. Crea uno o únete con un código.
          </Text>
        </View>
      ) : (
        challenges.map((ch) => {
          const maxScore = Math.max(
            1,
            ...ch.participants.map((p) => p.completedCount),
          );

          return (
            <View key={ch.id} style={commonStyles.sectionCard}>
              {/* Header del reto */}
              <View style={local.challengeHeader}>
                <View style={{ flex: 1 }}>
                  <Text style={commonStyles.sectionTitle}>{ch.title}</Text>
                  <Text style={local.metaText}>
                    Código: {ch.inviteCode} · {ch.participants.length}{" "}
                    participante{ch.participants.length === 1 ? "" : "s"}
                  </Text>
                </View>

                <TouchableOpacity
                  onPress={() => handleShareCode(ch)}
                  hitSlop={8}
                  style={local.sharePill}
                >
                  <Share2 size={14} color="#0B0B0D" />
                  <Text style={local.shareText}>Invitar</Text>
                </TouchableOpacity>
              </View>

              <Text style={local.hintText}>
                Se actualiza automáticamente cuando la marcas en Hoy o Metas.
              </Text>

              {/* Pista de carrera */}
              <View style={local.raceTrackWrap}>
                {ch.participants.map((p, idx) => {
                  const pct = Math.min(
                    100,
                    Math.round((p.completedCount / maxScore) * 100),
                  );
                  const isLeader = idx === 0 && p.completedCount > 0;
                  const isMe = p.userId === userId;

                  return (
                    <View key={p.userId} style={local.raceRow}>
                      <View style={local.raceTop}>
                        <View style={local.nameRow}>
                          <Text style={{ fontSize: 16 }}>{p.avatarEmoji}</Text>
                          <Text
                            style={[
                              local.playerName,
                              isMe && { fontWeight: "800" },
                            ]}
                          >
                            {p.displayName} {isMe ? "(tú)" : ""}
                          </Text>
                          {isLeader && <Trophy size={13} color="#FFB703" />}
                        </View>
                        <Text style={local.scoreText}>
                          {p.completedCount}{" "}
                          {p.completedCount === 1 ? "día" : "días"}
                        </Text>
                      </View>

                      <View style={local.trackBg}>
                        <View
                          style={[
                            local.trackFill,
                            {
                              width: `${Math.max(p.completedCount > 0 ? 8 : 0, pct)}%`,
                              backgroundColor: isLeader
                                ? "#FFB703"
                                : isMe
                                  ? "#0B0B0D"
                                  : "#6B7280",
                            },
                          ]}
                        />
                      </View>
                    </View>
                  );
                })}
              </View>
            </View>
          );
        })
      )}

      {/* --- MODAL CREAR RETO (OBLIGATORIO LIGAR A UNA META) --- */}
      <Modal visible={createOpen} transparent animationType="fade">
        <View style={commonStyles.modalBackdrop}>
          <View style={commonStyles.modalCard}>
            <View style={commonStyles.sectionHeader}>
              <Text style={commonStyles.sectionTitle}>
                Nuevo reto compartido
              </Text>
              <TouchableOpacity
                onPress={() => {
                  setCreateOpen(false);
                  setSelectedGoalId(null);
                }}
              >
                <X size={20} color={COLORS.textSecondary} />
              </TouchableOpacity>
            </View>

            <TextInput
              style={commonStyles.input}
              placeholder="Ej. Estudiar francés, Ir al gym..."
              placeholderTextColor={COLORS.placeholder}
              value={newTitle}
              onChangeText={setNewTitle}
            />

            <Text style={commonStyles.label}>Frecuencia</Text>
            <View style={local.freqRow}>
              {(
                [
                  { key: "daily", label: "Diario" },
                  { key: "weekly", label: "Semanal" },
                  { key: "monthly", label: "Mensual" },
                ] as const
              ).map((f) => {
                const active = newFreq === f.key;
                return (
                  <TouchableOpacity
                    key={f.key}
                    onPress={() => setNewFreq(f.key)}
                    style={[local.freqPill, active && local.freqPillActive]}
                  >
                    <Text
                      style={[local.freqText, active && { color: "#FFFFFF" }]}
                    >
                      {f.label}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            <Text style={commonStyles.label}>
              ¿A qué meta tuya se agregará? *
            </Text>
            <ScrollView style={{ maxHeight: 160, marginBottom: 12 }}>
              {localGoals.length === 0 ? (
                <Text style={commonStyles.emptyText}>
                  Primero crea una meta en la pestaña Metas.
                </Text>
              ) : (
                localGoals.map((g) => {
                  const active = selectedGoalId === g.id;
                  return (
                    <TouchableOpacity
                      key={g.id}
                      onPress={() => setSelectedGoalId(g.id)}
                      style={[
                        local.goalOption,
                        active && local.goalOptionActive,
                      ]}
                    >
                      <View
                        style={[
                          local.goalDot,
                          { backgroundColor: g.color || "#0B0B0D" },
                        ]}
                      />
                      <Text style={local.goalOptionText} numberOfLines={1}>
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
                (creating || !selectedGoalId) && { opacity: 0.6 },
              ]}
              onPress={handleCreate}
              disabled={creating || !selectedGoalId}
            >
              <Text style={commonStyles.primaryBtnText}>
                {creating ? "Creando..." : "Crear y obtener código"}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* --- MODAL OBLIGATORIO PARA LIGAR RETO AL UNIRSE --- */}
      <LinkChallengeToGoalModal
        visible={!!challengeToLink}
        challenge={challengeToLink}
        onClose={() => setChallengeToLink(null)}
        onConfirm={(_goalId, _createdSubGoalId) => {
          setChallengeToLink(null);
          loadChallenges();
        }}
      />

      {/* --- MODAL UNIRSE CON CÓDIGO --- */}
      <Modal visible={joinOpen} transparent animationType="fade">
        <View style={commonStyles.modalBackdrop}>
          <View style={commonStyles.modalCard}>
            <View style={commonStyles.sectionHeader}>
              <Text style={commonStyles.sectionTitle}>Unirme a un reto</Text>
              <TouchableOpacity
                onPress={() => {
                  setJoinOpen(false);
                  setFoundChallenge(null);
                  setCodeInput("");
                }}
              >
                <X size={20} color={COLORS.textSecondary} />
              </TouchableOpacity>
            </View>

            <View style={{ flexDirection: "row", gap: 8 }}>
              <TextInput
                style={[commonStyles.input, { flex: 1, marginBottom: 0 }]}
                placeholder="Ej. NEMI-4821"
                placeholderTextColor={COLORS.placeholder}
                value={codeInput}
                onChangeText={setCodeInput}
                autoCapitalize="characters"
              />
              <TouchableOpacity
                style={[commonStyles.primaryBtn, { paddingHorizontal: 16 }]}
                onPress={handleSearchCode}
                disabled={searching}
              >
                {searching ? (
                  <ActivityIndicator color="#FFFFFF" size="small" />
                ) : (
                  <RefreshCw size={16} color="#FFFFFF" />
                )}
              </TouchableOpacity>
            </View>

            {foundChallenge && (
              <View style={local.foundBox}>
                <Text style={local.foundTitle}>{foundChallenge.title}</Text>
                <Text style={local.metaText}>
                  Frecuencia: {foundChallenge.frequency}
                </Text>
                <TouchableOpacity
                  style={[
                    commonStyles.primaryBtn,
                    { marginTop: 12 },
                    joining && { opacity: 0.7 },
                  ]}
                  onPress={handleJoin}
                  disabled={joining}
                >
                  <Text style={commonStyles.primaryBtnText}>
                    {joining ? "Uniéndome..." : "Confirmar y unirme"}
                  </Text>
                </TouchableOpacity>
              </View>
            )}
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
}