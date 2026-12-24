import { useRef } from "react";
import { getMachineGamaHead } from "@/gameRules/battle/characters/babidi/machineGamaHead";
import { useBattleControls } from "@/hooks/battle/controls/useControls";
import { useBattleCombatActions } from "@/hooks/battle/main/battleCombatActions/useBattleCombatActions";
import { useSrGuaxinimBattle } from "@/hooks/battle/player/characters/srGuaxinim/battle/useSrGuaxinimBattle";
import { BabidiDomainConstants } from "@/data/characters/babidi";
import { isWalkingOnGround } from "@/gameRules/battle/playerStates/isWalkingOnGround";
import type { BattleCombatProps } from "@/hooks/battle/main/battleCore/types";
import type { RefObject } from "react";
import type { BattleCoreResult } from "./types";

type Params = {
  core: BattleCoreResult;
  props: BattleCombatProps;
  babidiMissileFireBurstRef: RefObject<
    | ((
        origin: { x: number; y: number },
        count: number,
        spacing: number,
      ) => void)
    | null
  >;
  battleLocked: boolean;
  oraPress: ReturnType<typeof useSrGuaxinimBattle>["oraPress"];
  handlePlayerHit: ReturnType<typeof useBattleCombatActions>["handlePlayerHit"];
  canCharge: boolean;
  charge: ReturnType<typeof useBattleCombatActions>["charge"];
  oraRelease: ReturnType<typeof useSrGuaxinimBattle>["oraRelease"];
};

/** Liga os botões de ataque, defesa e carga às ações da batalha. */
export function useCombatControls({
  core,
  props,
  babidiMissileFireBurstRef,
  battleLocked,
  oraPress,
  handlePlayerHit,
  canCharge,
  charge,
  oraRelease,
}: Params) {
  const {
    player,
    freezeActionsUntilRef,
    isGrabbedRef,
    grabFlippedRef,
    attack,
    lastBlockPressRef,
    setPlayer,
  } = core;
  const { PLAYER_SIZE } = props;

  // Ataque do Machine Gama: rajada que sai da cabeça dele, sem portal (#705).
  const machineGamaAttackReadyAtRef = useRef(0);
  const fireMachineGama = () => {
    const now = Date.now();
    if (now < machineGamaAttackReadyAtRef.current) return;
    machineGamaAttackReadyAtRef.current =
      now + BabidiDomainConstants.ATTACK_COOLDOWN_MS;
    babidiMissileFireBurstRef.current?.(
      getMachineGamaHead(player, PLAYER_SIZE),
      BabidiDomainConstants.ATTACK_MISSILES,
      BabidiDomainConstants.ATTACK_MISSILE_SPACING,
    );
  };

  useBattleControls({
    // O debuff da passiva do babidi desabilita habilidades, mas NÃO o ataque básico.
    disabled: battleLocked,
    attack: () => {
      if (freezeActionsUntilRef.current > Date.now()) return;
      if (isGrabbedRef.current && grabFlippedRef.current) return;
      if (isWalkingOnGround(player)) return;
      if (player.machineGamaControl) {
        fireMachineGama();
        return;
      }
      attack();
      oraPress();
    },
    blockStart: () => {
      if (player.machineGamaControl) return;
      if (freezeActionsUntilRef.current > Date.now()) return;
      if (player.state !== "blocked") {
        lastBlockPressRef.current = Date.now();
      }
      setPlayer((p) => {
        if (p.state === "jump" || p.state === "blockAttack") return p;
        return { ...p, state: "blocked" };
      });
    },
    blockEnd: () =>
      setPlayer((p) => {
        if (p.state !== "blocked") return p;
        return { ...p, state: "idle" };
      }),
    handlePlayerHit: () => {
      if (freezeActionsUntilRef.current > Date.now()) return;
      if (isWalkingOnGround(player)) return;
      // O ataque do Machine Gama é só a rajada de `attack`: seguir daqui
      // soltaria junto o básico do Babidi, com o míssil saindo do portal.
      if (player.machineGamaControl) return;
      handlePlayerHit();
    },
    playerState: player.state,
    onChargePress: canCharge
      ? () => {
          if (freezeActionsUntilRef.current > Date.now()) return;
          charge.startCharge();
        }
      : undefined,
    onChargeRelease: canCharge ? () => charge.cancelCharge() : undefined,
    onChargeCancel: canCharge ? () => charge.cancelCharge() : undefined,
    onComboRelease: oraRelease,
  });

  return {};
}
