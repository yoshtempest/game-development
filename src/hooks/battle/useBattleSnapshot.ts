import { useEffect } from "react";
import { useLatestRef } from "@/hooks/useLatestRef";
import type { BattleSocketMessage } from "@/hooks/useBattleSocket";
import type { NpcArena } from "@/utils/types/npc/arena";
import type {
  NPCBattleState,
  NPCDirection,
  NpcTrait,
} from "@/utils/types/npc/npc";

export type BattleSnapshot = {
  t: number;
  player?: {
    x: number;
    y: number;
    hp: number;
    state?: PlayerState;
    /** Direção do avatar remoto (o sprite não pode ficar fixo em "down"). */
    direction?: Direction;
    character?: string;
  };
  npc?: {
    x: number;
    y: number;
    hp: number;
    state?: NPCBattleState["state"];
    direction?: NPCDirection;
    hidden?: boolean;
    trait?: NpcTrait;
    phase?: number;
    /**
     * Projéteis ativos do NPC. O guest não simula projétil: ele desenha os do
     * líder, que é quem resolve colisão e dano.
     */
    projectiles?: Projectile[];
    /** Bichos, pedras e feixes do golpe: o guest só desenha. */
    arena?: NpcArena;
  };
};

/** Reenvio sem mudança: cobre quem entrou depois e mantém o líder "vivo". */
const HEARTBEAT_MS = 500;

/**
 * Envio do snapshot do líder. A recepção vive no `useBattleNet` (montado antes
 * da cena), porque o alvo remoto precisa existir já para a IA do NPC.
 */
export function useBattleSnapshot({
  isHost,
  send,
  getState,
}: {
  isHost: boolean;
  send: (msg: BattleSocketMessage) => void;
  getState: () => BattleSnapshot;
}) {
  // `getState` é recriado a cada render do chamador. Sem o ref, o effect
  // reiniciava o intervalo a cada frame e ele nunca chegava a disparar.
  const getStateRef = useLatestRef(getState);

  useEffect(() => {
    if (!isHost) return;
    // 20 Hz: projéteis andam rápido. O guest interpola entre snapshots; enviar
    // mais rápido que isso só gasta banda sem ganho visual perceptível.
    // Sem mudança nenhuma, só o heartbeat sai.
    let lastSignature = "";
    let lastSentAt = 0;
    const id = setInterval(() => {
      const snapshot = getStateRef.current();
      const now = Date.now();
      const signature = JSON.stringify({ ...snapshot, t: 0 });
      if (signature === lastSignature && now - lastSentAt < HEARTBEAT_MS) {
        return;
      }
      lastSignature = signature;
      lastSentAt = now;
      send({ type: "battleSnapshot", ...snapshot });
    }, 50);
    return () => clearInterval(id);
  }, [isHost, send, getStateRef]);
}
