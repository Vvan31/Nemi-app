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

function getTranslations() {
  const lang = useI18nStore.getState().lang;
  return translations[lang];
}

export async function ensureNotificationsReady(): Promise<boolean> {
  if (Platform.OS === "web") return false;
  const t = getTranslations();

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

function getPendingSummary() {
  const { goals, stepsToday, stepsTarget } = useNemiStore.getState();

  const pendingItems = goals.flatMap((g) =>
    g.subGoals.filter((s) => {
      const { showToday, doneToday } = getSubGoalTodayStatus(s);
      return showToday && !doneToday;
    }),
  );

  const stepsLeft = Math.max(0, stepsTarget - stepsToday);
  return {
    pendingCount: pendingItems.length,
    stepsLeft,
  };
}

export async function scheduleDailyReminders() {
  if (Platform.OS === "web") return;
  const ready = await ensureNotificationsReady();
  if (!ready) return;

  const t = getTranslations();

  // Cancel old schedules so we don't stack duplicates
  await Notifications.cancelScheduledNotificationAsync(MORNING_ID).catch(() => {});
  await Notifications.cancelScheduledNotificationAsync(EVENING_ID).catch(() => {});

  const { pendingCount, stepsLeft } = getPendingSummary();

  // 8:00 AM — Morning pending items
  const morningBody =
    pendingCount > 0
      ? t.notifMorningPending(pendingCount)
      : t.notifMorningEmpty;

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

  // 6:00 PM — Evening check-in (pending items + steps)
  const parts: string[] = [];
  if (pendingCount > 0) {
    parts.push(t.notifEveningPendingCount(pendingCount));
  }
  if (stepsLeft > 0) {
    parts.push(t.notifEveningStepsLeft(stepsLeft.toLocaleString()));
  }

  const eveningBody =
    parts.length > 0
      ? t.notifEveningBody(parts.join(t.notifEveningJoiner))
      : t.notifEveningAllDone;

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