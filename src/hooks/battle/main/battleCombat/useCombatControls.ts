import { useEffect, useRef } from "react";
import { getMachineGamaHead } from "@/gameRules/battle/characters/babidi/machineGamaHead";
import { useBattleControls } from "@/hooks/battle/controls/useControls";
import { useBattleCombatActions } from "@/hooks/battle/main/battleCombatActions/useBattleCombatActions";
import { useSrGuaxinimBattle } from "@/hooks/battle/player/characters/srGuaxinim/battle/useSrGuaxinimBattle";
import { BabidiDomainConstants } from "@/data/characters/babidi";
import { SR_GUAXINIM_CHARGE_HOLD_MS } from "@/data/characters/srGuaxinim/srGuaxinim";
import { isCounterReady } from "@/gameRules/battle/counterWindow";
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
  const isSrGuaxinim = player.character === "srGuaxinim";

  // Ataque do Machine Gama: rajada que sai da cabeça dele, sem portal (#705, #927).
  const machineGamaAttackReadyAtRef = useRef(0);
  const fireMachineGama = () => {
    const now = Date.now();
    if (now < machineGamaAttackReadyAtRef.current) return;
    machineGamaAttackReadyAtRef.current =
      now + BabidiDomainConstants.ATTACK_COOLDOWN_MS;
    setPlayer((p) => (p.machineGamaControl ? { ...p, state: "attack" } : p));
    babidiMissileFireBurstRef.current?.(
      getMachineGamaHead(player, PLAYER_SIZE),
      BabidiDomainConstants.ATTACK_MISSILES,
      BabidiDomainConstants.ATTACK_MISSILE_SPACING,
    );
  };

  // O contra-ataque termina em `idle`; com o botão ainda pressionado o jogador
  // espera continuar defendendo.
  const isBlockHeldRef = useRef(false);
  const lastStateRef = useRef(player.state);
  useEffect(() => {
    const isCounterOver =
      lastStateRef.current === "blockAttack" && player.state === "idle";
    lastStateRef.current = player.state;
    if (!isCounterOver || !isBlockHeldRef.current) return;
    setPlayer((p) => (p.state === "idle" ? { ...p, state: "blocked" } : p));
  }, [player.state, setPlayer]);

  // Com a batalha travada os controles saem da pilha e o "soltar" se perde.
  useEffect(() => {
    if (battleLocked) isBlockHeldRef.current = false;
  }, [battleLocked]);

  /** Quando o bloqueio foi solto; 0 depois que o contra-ataque o consome. */
  const blockReleasedAtRef = useRef(0);
  const isLateCounter = () =>
    isCounterReady(player, blockReleasedAtRef.current, Date.now());

  useBattleControls({
    // O debuff da passiva do babidi desabilita habilidades, mas NÃO o ataque básico.
    disabled: battleLocked,
    attack: () => {
      if (freezeActionsUntilRef.current > Date.now()) return;
      if (isGrabbedRef.current && grabFlippedRef.current) return;
      const isCounter = isLateCounter();
      if (isWalkingOnGround(player) && !isCounter) return;
      if (player.machineGamaControl) {
        fireMachineGama();
        return;
      }
      attack(isCounter);
      oraPress();
    },
    blockStart: () => {
      if (player.machineGamaControl) return;
      isBlockHeldRef.current = true;
      if (freezeActionsUntilRef.current > Date.now()) return;
      if (player.state !== "blocked") {
        lastBlockPressRef.current = Date.now();
      }
      setPlayer((p) => {
        if (p.state === "jump" || p.state === "blockAttack") return p;
        return { ...p, state: "blocked" };
      });
    },
    blockEnd: () => {
      isBlockHeldRef.current = false;
      if (player.state === "blocked") blockReleasedAtRef.current = Date.now();
      setPlayer((p) => {
        if (p.state !== "blocked") return p;
        return { ...p, state: "idle" };
      });
    },
    isLateCounter,
    handlePlayerHit: () => {
      if (freezeActionsUntilRef.current > Date.now()) return;
      const isCounter = isLateCounter();
      if (isWalkingOnGround(player) && !isCounter) return;
      // O ataque do Machine Gama é só a rajada de `attack`: seguir daqui
      // soltaria junto o básico do Babidi, com o míssil saindo do portal.
      if (player.machineGamaControl) return;
      handlePlayerHit(isCounter);
      blockReleasedAtRef.current = 0;
    },
    playerState: player.state,
    onChargePress: canCharge
      ? () => {
          if (freezeActionsUntilRef.current > Date.now()) return;
          // O SrGuaxinim segurava a pose de ataque (ORA) antes da carga: ao
          // começar a carregar, solta essa pose para o estado `charging` valer.
          const started = charge.startCharge();
          if (started && player.character === "srGuaxinim") oraRelease();
        }
      : undefined,
    onChargeRelease: canCharge ? () => charge.cancelCharge() : undefined,
    onChargeCancel: canCharge ? () => charge.cancelCharge() : undefined,
    onComboRelease: oraRelease,
    chargeAfterAttack: isSrGuaxinim,
    chargeHoldMs: isSrGuaxinim
      ? SR_GUAXINIM_CHARGE_HOLD_MS
      : undefined,
  });

  return {};
}
