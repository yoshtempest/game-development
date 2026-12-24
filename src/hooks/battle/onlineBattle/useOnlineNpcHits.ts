import { useEffect } from "react";
import { useLatestRef } from "@/hooks/useLatestRef";
import { applyPlayerStatus } from "@/gameRules/battle/status/statusEffects";
import { clampX } from "@/gameRules/movement/clampX";
import { launchPlayer } from "@/gameRules/battle/launchPlayer";
import type { BattleNet } from "@/hooks/battle/useBattleNet";
import type { NpcHitIntent } from "@/hooks/battle/coop/types";
import type { useBattleSystem } from "@/hooks/battle/main/battleSystem/useSystem";

type Props = {
  battle: ReturnType<typeof useBattleSystem>;
  net: BattleNet;
  playerId: string | null;
  honoredSequence: boolean;
  setPlayer: React.Dispatch<React.SetStateAction<Player>>;
};

/**
 * Guest: resolve golpes do NPC decididos pelo líder. O líder manda a *intenção*
 * (natureza/multiplicador); o cliente dono do alvo resolve armadura, esquiva,
 * bloqueio e status com os próprios dados.
 */
export function useOnlineNpcHits({
  battle,
  net,
  playerId,
  honoredSequence,
  setPlayer,
}: Props) {
  const { isGuest, isPvp, subscribe } = net;
  const battleRef = useLatestRef(battle);
  const setPlayerRef = useLatestRef(setPlayer);
  const honoredSequenceRef = useLatestRef(honoredSequence);

  useEffect(() => {
    if (!isGuest || isPvp || !playerId) return;
    return subscribe("battleNpcHit", (message) => {
      const hit = message as unknown as NpcHitIntent;
      if (hit.to !== playerId) return;
      const currentBattle = battleRef.current;
      const displacementLocked = honoredSequenceRef.current;

      const pushAway = (
        npcX: number | undefined,
        distance: number,
        ms: number,
      ) => {
        if (npcX == null || displacementLocked) return;
        setPlayerRef.current((p) => {
          const direction = npcX > p.x ? -1 : 1;
          return {
            ...p,
            pullFromX: p.x,
            pullToX: clampX(p.x + direction * distance),
            pullStartTime: Date.now(),
            pullDuration: ms,
          };
        });
      };

      switch (hit.source) {
        case "melee":
          currentBattle.npcMeleeHit(hit.multiplier, hit.damageKind, true);
          break;
        case "ranged":
          currentBattle.npcRangedHit(hit.damageKind, true);
          break;
        case "burst":
          currentBattle.npcBurstHit(hit.pushDir ?? 1);
          break;
        case "fixed":
          currentBattle.npcFixedHit(hit.amount ?? 1);
          break;
        case "laser":
          currentBattle.npcFixedHit(hit.amount ?? 1);
          pushAway(hit.npcX, 5, 0);
          break;
        case "throw":
          currentBattle.npcThrowHit(hit.multiplier ?? 1);
          break;
        case "unblockable":
          currentBattle.npcUnblockableHit(hit.amount ?? 1);
          break;
        case "execute":
          currentBattle.damagePlayerHp(currentBattle.playerMaxHp, {
            uncapped: true,
          });
          break;
        case "status":
          if (hit.status) {
            setPlayerRef.current((p) => applyPlayerStatus(p, hit.status!));
          }
          break;
        case "push":
          pushAway(hit.npcX, 200, 300);
          break;
        case "pull":
          if (hit.npcX != null && !displacementLocked) {
            setPlayerRef.current((p) => {
              const direction = hit.npcX! > p.x ? 1 : -1;
              return {
                ...p,
                pullFromX: p.x,
                pullToX: clampX(p.x + direction * 200),
                pullStartTime: Date.now(),
              };
            });
          }
          break;
        case "ram":
          if (hit.toX != null && !displacementLocked) {
            setPlayerRef.current((p) => ({
              ...p,
              x: clampX(hit.toX!),
              battleDirection: hit.direction ?? p.battleDirection,
            }));
          }
          break;
        case "throwStart":
          if (hit.npcX != null && !displacementLocked) {
            setPlayerRef.current((p) => {
              const direction = hit.npcX! > p.x ? -1 : 1;
              return {
                ...p,
                throwStartTime: Date.now(),
                throwFromX: p.x,
                throwToX: clampX(p.x + direction * 300),
                battleDirection: hit.direction ?? p.battleDirection,
                state: "fallen",
              };
            });
          }
          break;
        case "launch":
          if (hit.velY != null && !displacementLocked) {
            setPlayerRef.current((p) => launchPlayer(p, hit.velY!));
          }
          break;
        case "drag":
          if (hit.npcX != null && hit.npcY != null && !displacementLocked) {
            setPlayerRef.current((p) => ({
              ...p,
              x: clampX(hit.npcX! - 8),
              y: hit.npcY! + 4,
              state: "fallen",
              battleDirection: hit.npcX! >= p.x ? "right" : "left",
            }));
            // O arrasto do alfa aplica 1 hit fixo no início, como no dono.
            currentBattle.npcFixedHit(hit.amount ?? 1);
          }
          break;
        case "grab":
          if (hit.flipped != null && !displacementLocked) {
            setPlayerRef.current((p) => ({
              ...p,
              grabbedUntil: Date.now() + 4000,
            }));
          }
          break;
        default:
          break;
      }
    });
  }, [
    isGuest,
    isPvp,
    playerId,
    subscribe,
    battleRef,
    setPlayerRef,
    honoredSequenceRef,
  ]);
}
