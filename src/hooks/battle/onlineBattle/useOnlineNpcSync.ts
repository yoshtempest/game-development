import { useEffect, useRef, useState } from "react";
import { useLatestRef } from "@/hooks/useLatestRef";
import { useBattleSnapshot } from "@/hooks/battle/useBattleSnapshot";
import { useInterpolatedSnapshot } from "@/hooks/battle/useInterpolatedSnapshot";
import { clampX } from "@/gameRules/movement/clampX";
import type { BattleNet } from "@/hooks/battle/useBattleNet";
import type { BattleSnapshot } from "@/hooks/battle/useBattleSnapshot";
import type { useNpcAI } from "@/hooks/battle/npc/ai/useAi";
import type { useBattleSystem } from "@/hooks/battle/main/battleSystem/useSystem";

type Props = {
  player: Player;
  npc: ReturnType<typeof useNpcAI>;
  battle: ReturnType<typeof useBattleSystem>;
  net: BattleNet;
};

/**
 * Sincroniza o NPC entre líder e guest no co-op: o líder publica snapshots
 * autoritativos; o guest espelha posição/estado/projéteis e adota HP/fase.
 */
export function useOnlineNpcSync({ player, npc, battle, net }: Props) {
  const { isHost, isGuest, isPvp, send, subscribe, remoteSnapshot } = net;
  const [guestHasSnapshot, setGuestHasSnapshot] = useState(false);

  const buildSnapshot = (): BattleSnapshot => ({
    t: Date.now(),
    player: {
      x: player.x,
      y: player.y,
      hp: battle.playerHP,
      state: player.state,
      direction: player.battleDirection,
      character: player.character,
    },
    npc: {
      x: npc.x,
      y: npc.y,
      hp: battle.npcHP,
      state: npc.state,
      direction: npc.direction,
      hidden: npc.hidden,
      trait: npc.trait,
      phase: battle.npcPhase ?? 1,
      projectiles: npc.projectiles,
      arena: npc.ai?.arena,
    },
  });
  const buildSnapshotRef = useLatestRef(buildSnapshot);

  useBattleSnapshot({
    isHost,
    send,
    getState: buildSnapshot,
  });

  const interpolatedRemoteSnapshot = useInterpolatedSnapshot(
    isHost ? null : remoteSnapshot,
  );

  useEffect(() => {
    if (!isGuest || !remoteSnapshot) return;
    setGuestHasSnapshot(true);
  }, [isGuest, remoteSnapshot]);

  // Guest: espelha o NPC autoritativo do líder (posição interpolada por RAF).
  const setNpc = npc.setNpc;
  const setNpcProjectiles = npc.setProjectiles;
  const interpolatedNpc = interpolatedRemoteSnapshot?.npc;

  useEffect(() => {
    if (!isGuest || isPvp || !interpolatedNpc) return;
    setNpc((previous) => {
      const x = clampX(interpolatedNpc.x);
      const y = interpolatedNpc.y;
      const state = interpolatedNpc.state ?? previous.state;
      const direction = interpolatedNpc.direction ?? previous.direction;
      const hidden = interpolatedNpc.hidden ?? previous.hidden;
      const trait = interpolatedNpc.trait;
      if (
        previous.x === x &&
        previous.y === y &&
        previous.state === state &&
        previous.direction === direction &&
        previous.hidden === hidden &&
        previous.trait === trait
      ) {
        return previous;
      }
      return { ...previous, x, y, state, direction, hidden, trait };
    });
  }, [isGuest, isPvp, interpolatedNpc, setNpc]);

  useEffect(() => {
    if (!isGuest || isPvp) return;
    setNpcProjectiles(remoteSnapshot?.npc?.projectiles ?? []);
  }, [isGuest, isPvp, remoteSnapshot?.npc?.projectiles, setNpcProjectiles]);

  const remoteArena = remoteSnapshot?.npc?.arena;
  useEffect(() => {
    if (!isGuest || isPvp) return;
    setNpc((previous) =>
      previous.ai?.arena === remoteArena
        ? previous
        : { ...previous, ai: { ...previous.ai, arena: remoteArena } },
    );
  }, [isGuest, isPvp, remoteArena, setNpc]);

  // HP que o líder mandou por último: distingue queda causada pelo guest
  // (que precisa ser relatada) de uma queda vinda do snapshot.
  const lastAppliedHostHpRef = useRef<number | null>(null);
  const prevLocalHpRef = useRef<number | null>(null);
  // Setters estáveis: `battle` é recriado a cada render e não serve de dep.
  const setNpcHP = battle.setNpcHP;
  const setNpcPhase = battle.setNpcPhase;
  const npcHP = battle.npcHP;

  useEffect(() => {
    if (!isGuest || isPvp) return;
    const snap = remoteSnapshot?.npc;
    if (!snap) return;
    lastAppliedHostHpRef.current = snap.hp;
    setNpcHP(snap.hp);
    if (snap.phase != null) setNpcPhase(snap.phase);
  }, [isGuest, isPvp, remoteSnapshot, setNpcHP, setNpcPhase]);

  // Guest devolve ao líder só o dano que ele próprio causou.
  useEffect(() => {
    if (!isGuest || isPvp) return;
    const prev = prevLocalHpRef.current;
    prevLocalHpRef.current = npcHP;
    if (prev == null || npcHP >= prev) return;
    if (lastAppliedHostHpRef.current === npcHP) return;
    send({ type: "battleNpcDamage", amount: prev - npcHP });
  }, [isGuest, isPvp, npcHP, send]);

  // Líder aplica o dano relatado pelo guest no NPC autoritativo.
  useEffect(() => {
    if (!isHost || isPvp) return;
    return subscribe("battleNpcDamage", (message) => {
      const amount = Number(message.amount ?? 0);
      if (!Number.isFinite(amount) || amount <= 0) return;
      setNpcHP((hp) => Math.max(0, hp - amount));
    });
  }, [isHost, isPvp, subscribe, setNpcHP]);

  // Host: responde a requestSync com snapshot completo.
  useEffect(() => {
    if (!isHost) return;
    return subscribe("requestSync", () => {
      send({
        type: "battleSnapshot",
        ...buildSnapshotRef.current(),
      });
    });
  }, [isHost, subscribe, send, buildSnapshotRef]);

  return { guestHasSnapshot, interpolatedRemoteSnapshot };
}
