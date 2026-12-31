import * as Notifications from "expo-notifications";
import { Platform } from "react-native";
import { translations, useI18nStore } from "../i18n";
import { getSubGoalTodayStatus, useNemiStore } from "../store/useNemiStore";

// Show notifications as banners even when the app is open
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

const MORNING_ID = "nemi-morning-reminder";
const EVENING_ID = "nemi-evening-reminder";

function getLangAndTranslations() {
  const lang = useI18nStore.getState().lang;
  return { lang, t: translations[lang] };
}

export async function ensureNotificationsReady(): Promise<boolean> {
  if (Platform.OS === "web") return false;
  const { t } = getLangAndTranslations();

  if (Platform.OS === "android") {
    await Notifications.setNotificationChannelAsync("nemi-daily", {
      name: t.notifChannelName,
      importance: Notifications.AndroidImportance.DEFAULT,
      vibrationPattern: [0, 250, 250, 250],
      lightColor: "#FFB703",
    });
  }

  const { status: existingStatus } = await Notifications.getPermissionsAsync();
  let finalStatus = existingStatus;

  if (existingStatus !== "granted") {
    const { status } = await Notifications.requestPermissionsAsync();
    finalStatus = status;
  }

  return finalStatus === "granted";
}

function getTodaySummary() {
  const { goals, stepsToday, stepsTarget } = useNemiStore.getState();

  const todaySubGoals = goals.flatMap((g) =>
    g.subGoals.filter((s) => getSubGoalTodayStatus(s).showToday),
  );

  const pendingItems = todaySubGoals.filter(
    (s) => !getSubGoalTodayStatus(s).doneToday,
  );
  const completedCount = todaySubGoals.length - pendingItems.length;
  const totalCount = todaySubGoals.length;

  const stepsLeft = Math.max(0, stepsTarget - stepsToday);

  return {
    totalCount,
    completedCount,
    pendingCount: pendingItems.length,
    pendingTitles: pendingItems.map((s) => s.title),
    stepsLeft,
  };
}

export async function scheduleDailyReminders() {
  if (Platform.OS === "web") return;
  const ready = await ensureNotificationsReady();
  if (!ready) return;

  const { lang, t } = getLangAndTranslations();
  const isEs = lang === "es";

  // Cancel old schedules so we don't stack duplicates
  await Notifications.cancelScheduledNotificationAsync(MORNING_ID).catch(
    () => {},
  );
  await Notifications.cancelScheduledNotificationAsync(EVENING_ID).catch(
    () => {},
  );

  const { totalCount, completedCount, pendingCount, pendingTitles, stepsLeft } =
    getTodaySummary();

  // 8:00 AM — Pendientes de HOY (con lista de nombres)
  let morningBody: string;
  if (pendingCount > 0) {
    const preview = pendingTitles.slice(0, 3).join(", ");
    const extra = pendingCount > 3 ? ` (+${pendingCount - 3})` : "";
    morningBody = isEs
      ? `Hoy tienes ${pendingCount} pendientes: ${preview}${extra}.`
      : `You have ${pendingCount} tasks today: ${preview}${extra}.`;
  } else {
    morningBody = t.notifMorningEmpty;
  }

  await Notifications.scheduleNotificationAsync({
    identifier: MORNING_ID,
    content: {
      title: t.notifMorningTitle,
      body: morningBody,
      sound: true,
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DAILY,
      hour: 8,
      minute: 0,
      channelId: "nemi-daily",
    },
  });

  // 6:00 PM — Progreso "X de Y completados, ¡tú puedes!"
  let eveningBody: string;
  if (totalCount === 0) {
    eveningBody =
      stepsLeft > 0
        ? isEs
          ? `Te faltan ${stepsLeft.toLocaleString()} pasos hoy, ¡tú puedes!`
          : `${stepsLeft.toLocaleString()} steps left today, you got this!`
        : t.notifEveningAllDone;
  } else if (completedCount < totalCount) {
    const stepsNote =
      stepsLeft > 0
        ? isEs
          ? ` · Faltan ${stepsLeft.toLocaleString()} pasos`
          : ` · ${stepsLeft.toLocaleString()} steps left`
        : "";
    eveningBody = isEs
      ? `${completedCount} de ${totalCount} completados, ¡tú puedes!${stepsNote}`
      : `${completedCount} of ${totalCount} completed, you got this!${stepsNote}`;
  } else {
    eveningBody =
      stepsLeft > 0
        ? isEs
          ? `¡${completedCount} de ${totalCount} completados! Solo te faltan ${stepsLeft.toLocaleString()} pasos.`
          : `${completedCount} of ${totalCount} completed! Just ${stepsLeft.toLocaleString()} steps left.`
        : t.notifEveningAllDone;
  }

  await Notifications.scheduleNotificationAsync({
    identifier: EVENING_ID,
    content: {
      title: t.notifEveningTitle,
      body: eveningBody,
      sound: true,
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DAILY,
      hour: 18,
      minute: 0,
      channelId: "nemi-daily",
    },
  });
}