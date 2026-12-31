import { supabase } from "@/services/supabase";

const generateInviteCode = () =>
  `NEMI-${Math.random().toString(36).substring(2, 6).toUpperCase()}`;

// 1) Asegurar que el usuario tenga perfil en public.profiles
export async function upsertMyProfile(
  displayName: string,
  avatarEmoji = "🎯",
) {
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Debes iniciar sesión");

  const { data, error } = await supabase
    .from("profiles")
    .upsert({
      id: user.id,
      display_name: displayName.trim(),
      avatar_emoji: avatarEmoji,
      updated_at: new Date().toISOString(),
    })
    .select()
    .single();

  if (error) throw error;
  return data;
}

// 2) Crear un reto compartido y unirte como primer miembro
export async function createSharedChallenge(params: {
  title: string;
  frequency: "daily" | "weekly" | "monthly";
  localSubgoalId: string;
  targetValue?: number;
  unit?: string;
}) {
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Debes iniciar sesión");

  const inviteCode = generateInviteCode();

  const { data: challenge, error } = await supabase
    .from("shared_challenges")
    .insert({
      title: params.title.trim(),
      invite_code: inviteCode,
      frequency: params.frequency,
      target_value: params.targetValue ?? null,
      unit: params.unit ?? null,
      created_by: user.id,
    })
    .select()
    .single();

  if (error) throw error;

  const { error: memberError } = await supabase
    .from("challenge_members")
    .insert({
      challenge_id: challenge.id,
      user_id: user.id,
      local_subgoal_id: params.localSubgoalId,
    });

  if (memberError) throw memberError;
  return challenge; // trae challenge.invite_code para compartir
}

// 3) Buscar reto por código (usa tu RPC segura)
export async function findChallengeByCode(codeInput: string) {
  const { data, error } = await supabase.rpc("find_challenge_by_code", {
    code_input: codeInput.trim(),
  });

  if (error) throw error;
  return (data?.[0] ?? null) as {
    id: string;
    title: string;
    frequency: string;
    target_value: number | null;
    unit: string | null;
  } | null;
}

// 4) Unirse a un reto y vincularlo con una submeta local
export async function joinChallenge(
  challengeId: string,
  localSubgoalId: string,
) {
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Debes iniciar sesión");

  const { error } = await supabase.from("challenge_members").upsert({
    challenge_id: challengeId,
    user_id: user.id,
    local_subgoal_id: localSubgoalId,
  });

  if (error) throw error;
}

// 5) Sincronizar check-in diario de una submeta vinculada
export async function syncChallengeCheckin(params: {
  challengeId: string;
  dateKey: string; // 'YYYY-MM-DD'
  completed: boolean;
  value?: number;
}) {
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Debes iniciar sesión");

  const { error } = await supabase.from("challenge_checkins").upsert(
    {
      challenge_id: params.challengeId,
      user_id: user.id,
      date_key: params.dateKey,
      completed: params.completed,
      value: params.value ?? null,
      updated_at: new Date().toISOString(),
    },
    { onConflict: "challenge_id,user_id,date_key" },
  );

  if (error) throw error;
}

// 6) Leer progreso de todos los miembros de un reto para una fecha
export async function getChallengeBoard(challengeId: string, dateKey: string) {
  const { data, error } = await supabase
    .from("challenge_members")
    .select(
      `
      user_id,
      profiles ( display_name, avatar_emoji ),
      checkins:challenge_checkins ( date_key, completed, value )
    `,
    )
    .eq("challenge_id", challengeId)
    .eq("checkins.date_key", dateKey);

  if (error) throw error;
  return data;
}

export interface RaceParticipant {
  userId: string;
  displayName: string;
  avatarEmoji: string;
  completedCount: number;
  doneToday: boolean;
  totalValue: number;
}

export interface MySharedChallenge {
  id: string;
  title: string;
  inviteCode: string;
  frequency: "daily" | "weekly" | "monthly";
  targetValue: number | null;
  unit: string | null;
  localSubgoalId: string;
  doneTodayByMe: boolean;
  participants: RaceParticipant[];
}

export async function getMyChallengesWithRace(
  todayKey: string,
  monthPrefix: string, // 'YYYY-MM'
): Promise<MySharedChallenge[]> {
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return [];

  // 1) Traer mis membresías con info del reto
  const { data: myMemberships, error } = await supabase
    .from("challenge_members")
    .select(
      `
      local_subgoal_id,
      shared_challenges (
        id, title, invite_code, frequency, target_value, unit
      )
    `,
    )
    .eq("user_id", user.id);

  if (error || !myMemberships) throw error || new Error("Error cargando retos");

  const results: MySharedChallenge[] = [];

  for (const row of myMemberships as any[]) {
    const ch = row.shared_challenges;
    if (!ch) continue;

    // 2) Traer todos los miembros de este reto + sus perfiles
    const { data: members } = await supabase
      .from("challenge_members")
      .select("user_id, profiles ( display_name, avatar_emoji )")
      .eq("challenge_id", ch.id);

    // 3) Traer check-ins del mes actual para calcular la carrera
    const { data: checkins } = await supabase
      .from("challenge_checkins")
      .select("user_id, date_key, completed, value")
      .eq("challenge_id", ch.id)
      .like("date_key", `${monthPrefix}%`);

    const participants: RaceParticipant[] = (members || []).map((m: any) => {
      const userCheckins = (checkins || []).filter(
        (c: any) => c.user_id === m.user_id,
      );
      const completedCount = userCheckins.filter((c: any) => c.completed).length;
      const doneToday = userCheckins.some(
        (c: any) => c.date_key === todayKey && c.completed,
      );
      const totalValue = userCheckins.reduce(
        (acc: number, c: any) => acc + (Number(c.value) || 0),
        0,
      );

      return {
        userId: m.user_id,
        displayName: m.profiles?.display_name || "Usuario",
        avatarEmoji: m.profiles?.avatar_emoji || "🎯",
        completedCount,
        doneToday,
        totalValue,
      };
    });

    // Ordenar como carrera: primero el que lleva más días completados (o valor)
    participants.sort((a, b) => {
      if (b.completedCount !== a.completedCount) {
        return b.completedCount - a.completedCount;
      }
      return b.totalValue - a.totalValue;
    });

    const me = participants.find((p) => p.userId === user.id);

    results.push({
      id: ch.id,
      title: ch.title,
      inviteCode: ch.invite_code,
      frequency: ch.frequency,
      targetValue: ch.target_value,
      unit: ch.unit,
      localSubgoalId: row.local_subgoal_id,
      doneTodayByMe: me?.doneToday ?? false,
      participants,
    });
  }

  return results;
}