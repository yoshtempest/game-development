import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import { useUpdate } from "@/contexts/Navbar/UpdateContext";

import {
  readEnabled,
  readPermission,
  type NotificationPermissionState,
} from "./Notification/helpers";
import { useNotificationEffects } from "./Notification/useNotificationEffects";
import { toggleNotificationPreference } from "./Notification/toggleNotificationPreference";

export type { NotificationPermissionState };

type NotificationContextType = {
  enabled: boolean;
  permission: NotificationPermissionState;
  toggleNotifications: () => void;
};

const NotificationContext = createContext<NotificationContextType | null>(
  null,
);

/**
 * Notificações locais do PWA (lembrete de jogar e aviso de atualização).
 *
 * Não existe servidor de push, então nada chega com o app fechado: o lembrete
 * só dispara enquanto o app segue aberto em segundo plano (aba oculta / PWA
 * minimizado). Por isso o "último jogo" é carimbado sempre que a página fica
 * visível, e um intervalo checa — só com a página oculta, para nunca avisar
 * quem está jogando — se já passaram `PLAY_REMINDER_HOURS`. `LAST_REMINDER_KEY`
 * garante um lembrete por período de ausência.
 *
 * O aviso de atualização reaproveita o `status` do `UpdateProvider` (precisa
 * estar dentro dele) e dispara uma vez por sessão quando um SW novo fica
 * esperando, já que o `applyUpdate` é manual e o jogador pode não abrir o menu.
 *
 * Tudo é opt-in: sem `enabled` e permissão `granted`, nada é mostrado.
 */
export function NotificationProvider({ children }: { children: ReactNode }) {
  const [enabled, setEnabled] = useState<boolean>(readEnabled);
  const [permission, setPermission] =
    useState<NotificationPermissionState>(readPermission);
  const { status } = useUpdate();

  const active = enabled && permission === "granted";

  useNotificationEffects(active, status);

  const toggleNotifications = useCallback(() => {
    toggleNotificationPreference({ enabled, setEnabled, setPermission });
  }, [enabled]);

  const value = useMemo(
    () => ({ enabled: active, permission, toggleNotifications }),
    [active, permission, toggleNotifications],
  );

  return (
    <NotificationContext.Provider value={value}>
      {children}
    </NotificationContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useNotifications() {
  const ctx = useContext(NotificationContext);
  if (!ctx) {
    throw new Error("useNotifications precisa do NotificationProvider");
  }
  return ctx;
}
