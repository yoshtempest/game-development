import { useEffect } from "react";
import type { Dispatch, RefObject, SetStateAction } from "react";

import type { ContainerSlots } from "@/utils/types/container";
import type { RespawnConfig } from "@/utils/types/container";

/** Intervalo de checagem do respawn: mínimo 100ms, máximo 1000ms. */
export function getRespawnCheckInterval(intervalMs: number): number {
  return Math.min(Math.max(intervalMs, 100), 1000);
}

type Params = {
  respawnRef: RefObject<RespawnConfig | undefined>;
  slotsRef: RefObject<ContainerSlots>;
  setSlots: Dispatch<SetStateAction<ContainerSlots>>;
  lastPickupTimeRef: RefObject<number | null>;
};

/** Efeito de respawn periódico do item do container (se configurado). */
export function useContainerRespawn({
  respawnRef,
  slotsRef,
  setSlots,
  lastPickupTimeRef,
}: Params): void {
  useEffect(() => {
    if (!respawnRef.current) return;

    const { intervalMs, slot, item } = respawnRef.current;

    // Inicializa lastPickupTimeRef na primeira execução:
    // - Se o slot estiver vazio, considera que o item já foi pego "agora"
    //   para que o contador comece a contar imediatamente.
    // - Se o slot tiver item, mantém null (ainda não foi pego).
    if (lastPickupTimeRef.current === null) {
      if (!slotsRef.current[slot]) {
        lastPickupTimeRef.current = Date.now();
      }
    }

    const checkAndRespawn = () => {
      // Se não houve pickup ainda (e slot tem item), não faz nada
      if (lastPickupTimeRef.current === null) return;

      const now = Date.now();
      const elapsed = now - lastPickupTimeRef.current;

      if (elapsed >= intervalMs) {
        // Verifica se o slot está vazio
        if (!slotsRef.current[slot]) {
          setSlots((prev) => {
            const next = [...prev];
            next[slot] = item;
            return next;
          });
          lastPickupTimeRef.current = null; // Reseta para não spammar
        }
      }
    };

    const checkInterval = getRespawnCheckInterval(intervalMs);
    const interval = setInterval(checkAndRespawn, checkInterval);
    return () => clearInterval(interval);
  }, [setSlots, slotsRef, respawnRef, lastPickupTimeRef]);
}
