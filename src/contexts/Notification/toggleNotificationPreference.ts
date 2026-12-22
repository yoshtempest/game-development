import { isNotificationSupported } from "@/utils/notifications";
import { readPermission, writeEnabled } from "./helpers";
import type { NotificationPermissionState } from "./helpers";

type Params = {
  enabled: boolean;
  setEnabled: (value: boolean) => void;
  setPermission: (value: NotificationPermissionState) => void;
};

/**
 * Alterna o opt-in de notificações: desligar é local; ligar pede permissão ao
 * browser quando ainda não foi decidida. `unsupported`/`denied` só atualizam o
 * estado exibido.
 */
export function toggleNotificationPreference({
  enabled,
  setEnabled,
  setPermission,
}: Params): void {
  if (!isNotificationSupported()) {
    setPermission("unsupported");
    return;
  }

  if (enabled) {
    setEnabled(false);
    writeEnabled(false);
    return;
  }

  if (Notification.permission === "granted") {
    setPermission("granted");
    setEnabled(true);
    writeEnabled(true);
    return;
  }

  if (Notification.permission === "denied") {
    setPermission("denied");
    return;
  }

  void Notification.requestPermission()
    .then((result) => {
      setPermission(result);
      const granted = result === "granted";
      setEnabled(granted);
      writeEnabled(granted);
    })
    .catch(() => setPermission(readPermission()));
}
