import { useEffect, useRef } from "react";

import {
  REMINDER_CHECK_INTERVAL_MS,
  showLocalNotification,
} from "@/utils/notifications";
import {
  shouldSendPlayReminder,
  stampLastPlayedIfVisible,
} from "./helpers";

/**
 * Efeitos do PWA: carimba o último jogo quando a página fica visível, checa o
 * lembrete enquanto `active` e avisa uma vez por sessão quando há SW novo.
 */
export function useNotificationEffects(
  active: boolean,
  updateStatus: string,
): void {
  const notifiedUpdateRef = useRef(false);

  useEffect(() => {
    stampLastPlayedIfVisible();
    document.addEventListener("visibilitychange", stampLastPlayedIfVisible);
    return () =>
      document.removeEventListener("visibilitychange", stampLastPlayedIfVisible);
  }, []);

  useEffect(() => {
    if (!active) return;

    function checkReminder() {
      if (!shouldSendPlayReminder(Date.now())) return;
      void showLocalNotification(
        "Jomasio Adventures",
        "Sentimos sua falta! Volte para continuar sua aventura.",
        "play-reminder",
      );
    }

    const interval = window.setInterval(
      checkReminder,
      REMINDER_CHECK_INTERVAL_MS,
    );
    document.addEventListener("visibilitychange", checkReminder);
    return () => {
      window.clearInterval(interval);
      document.removeEventListener("visibilitychange", checkReminder);
    };
  }, [active]);

  useEffect(() => {
    if (!active || updateStatus !== "available" || notifiedUpdateRef.current) {
      return;
    }
    notifiedUpdateRef.current = true;
    void showLocalNotification(
      "Nova versão disponível",
      "Abra Configurações e toque em \"Atualizar agora\" para receber as novidades.",
      "app-update",
    );
  }, [active, updateStatus]);
}
