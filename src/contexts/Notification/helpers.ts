import {
  LAST_PLAYED_KEY,
  LAST_REMINDER_KEY,
  NOTIFICATIONS_ENABLED_KEY,
} from "@/data/storageKeys";
import {
  isNotificationSupported,
  PLAY_REMINDER_HOURS,
  readTimestamp,
  writeTimestamp,
} from "@/utils/notifications";

export type NotificationPermissionState =
  | NotificationPermission
  | "unsupported";

export const REMINDER_MS = PLAY_REMINDER_HOURS * 60 * 60 * 1000;

export function readEnabled(): boolean {
  try {
    return localStorage.getItem(NOTIFICATIONS_ENABLED_KEY) === "1";
  } catch {
    return false;
  }
}

export function writeEnabled(value: boolean): void {
  try {
    localStorage.setItem(NOTIFICATIONS_ENABLED_KEY, value ? "1" : "0");
  } catch {
    return;
  }
}

export function readPermission(): NotificationPermissionState {
  return isNotificationSupported() ? Notification.permission : "unsupported";
}

/** Carimba o último jogo, mas só enquanto a página está visível. */
export function stampLastPlayedIfVisible(): void {
  if (document.visibilityState === "visible") {
    writeTimestamp(LAST_PLAYED_KEY, Date.now());
  }
}

/**
 * Decide se o lembrete de "sentimos sua falta" deve disparar agora. Só vale
 * com a página oculta e após `PLAY_REMINDER_HOURS` sem jogo; `lastReminder`
 * garante um aviso por período de ausência.
 */
export function shouldSendPlayReminder(now: number): boolean {
  if (document.visibilityState !== "hidden") return false;
  const lastPlayed = readTimestamp(LAST_PLAYED_KEY);
  if (lastPlayed === null) return false;
  if (now - lastPlayed < REMINDER_MS) return false;
  const lastReminder = readTimestamp(LAST_REMINDER_KEY);
  if (lastReminder !== null && lastReminder > lastPlayed) return false;
  writeTimestamp(LAST_REMINDER_KEY, now);
  return true;
}
