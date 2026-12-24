import { useBattleAttempt } from "@/contexts/Battle/BattleAttemptContext";
import { useCallback, useEffect, useRef } from "react";
import { useBattleStageSetup } from "@/hooks/battle/useBattleStageSetup";
import { useDefeatFlow } from "@/hooks/battle/defeat/useDefeatFlow";
import { BATTLE_SPAWN } from "@/gameRules/battle/spawnPoints";
import type { BattleSceneProps } from "./types";
import type { Dispatch, RefObject, SetStateAction } from "react";

type Params = {
  props: BattleSceneProps;
  setup: ReturnType<typeof useBattleStageSetup>;
  coopSpectator: boolean;
  runDefeatRef: RefObject<() => void>;
  setCoopSpectator: Dispatch<SetStateAction<boolean>>;
  handleRetryBase: ReturnType<typeof useDefeatFlow>["handleRetry"];
};

/** Ponto de nascimento, derrota em dupla e nova tentativa no co-op e no duelo. */
export function useSceneCoop({
  props,
  setup,
  coopSpectator,
  runDefeatRef,
  setCoopSpectator,
  handleRetryBase,
}: Params) {
  const { coop } = props;
  const { setPlayer, player } = setup;

  const coopActive = coop?.active ?? false;
  const coopAuthoritative = coop?.authoritative ?? true;
  const coopRemoteAlive = coop?.remoteAlive ?? true;
  const isCoopGuest = coopActive && !coopAuthoritative;
  const isPvpRight = (coop?.pvp ?? false) && coop?.pvpSide === "right";
  const needsCustomSpawn = isCoopGuest || isPvpRight;

  /**
   * Põe o jogador local no próprio spawn. `BATTLE_DEFAULT_STATE` manda todo
   * mundo para `BATTLE_SPAWN.player`; o guest do co-op e o lado direito do
   * duelo precisam de outro ponto, senão nascem sobre o parceiro/oponente.
   */
  const applyLocalSpawn = useCallback(() => {
    if (isPvpRight) {
      setPlayer((p) => ({
        ...p,
        x: BATTLE_SPAWN.pvpRight.x,
        battleDirection: "left",
      }));
      return;
    }
    if (isCoopGuest) {
      setPlayer((p) => ({ ...p, x: BATTLE_SPAWN.coopPlayer.x }));
    }
  }, [isPvpRight, isCoopGuest, setPlayer]);

  // O guest nasce no spawn do parceiro: `BATTLE_DEFAULT_STATE` (aplicado pelo
  // `setMode("battle")` no mount e pelo `resetBattleState` do retry) põe todo
  // mundo em `BATTLE_SPAWN.player`, e os dois avatares ficavam sobrepostos.
  const coopSpawnedRef = useRef(false);
  useEffect(() => {
    if (!needsCustomSpawn || player.mode !== "battle") return;
    if (coopSpawnedRef.current) return;
    coopSpawnedRef.current = true;
    applyLocalSpawn();
  }, [needsCustomSpawn, player.mode, applyLocalSpawn]);

  // Líder caído + parceiro caído = derrota da dupla. O `runDefeat` liga o
  // `showDefeat`, que o `useOnlineBattle` transforma no `battleEnd` do guest.
  const coopDefeatRanRef = useRef(false);
  useEffect(() => {
    if (!coopSpectator || !coopActive || !coopAuthoritative) return;
    if (coopRemoteAlive || coopDefeatRanRef.current) return;
    coopDefeatRanRef.current = true;
    runDefeatRef.current();
  }, [coopSpectator, coopActive, coopAuthoritative, coopRemoteAlive, runDefeatRef]);

  const { startNewAttempt } = useBattleAttempt();
  const handleRetry = useCallback(() => {
    setCoopSpectator(false);
    coopDefeatRanRef.current = false;
    startNewAttempt();
    handleRetryBase();
    applyLocalSpawn();
  }, [setCoopSpectator, startNewAttempt, handleRetryBase, applyLocalSpawn]);

  /**
   * Derrota local disparada de fora (guest recebendo o `battleEnd` do líder):
   * registra morte/tempo do próprio personagem, que o guest não fez ao cair
   * porque virou espectador.
   */
  const runCoopDefeat = useCallback(() => {
    runDefeatRef.current();
  }, [runDefeatRef]);

  return { handleRetry, runCoopDefeat };
}
