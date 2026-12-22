import { useCallback, useRef, useState } from "react";

import { useLatestRef } from "@/hooks/useLatestRef";
import { useStableCallback } from "@/hooks/useStableCallback";
import { BabidiDomainConstants } from "@/data/characters/babidi";
import { useSkillGuard } from "@/hooks/battle/player/characters/skillGuard/useSkillGuard";
import { useMenuPause } from "@/hooks/battle/utilities/useMenuPause";
import { usePausableTimers } from "@/hooks/battle/utilities/pausableTimers/usePausableTimers";

import { useMachineGamaBoarding } from "./useMachineGamaBoarding";

export type MachineGamaState = {
  x: number;
  y: number;
  state:
    "walk" | "entering" | "idle" | "attack" | "run" | "falling" | "exploding";
} | null;

export type BabidiDomainExpansionApi = {
  domainExpansionActive: boolean;
  domainExpansionShattering: boolean;
  press: () => void;
  usable: boolean;
  machineGama: MachineGamaState;
  machineGamaShield: number;
  machineGamaShieldRef: React.RefObject<number>;
  /** Espelha na HUD a vida que sobrou depois de um golpe. */
  hitMachineGama: (hp: number) => void;
  breakMachineGama: () => void;
  machineGamaControl: boolean;
};

export type BabidiDomainExpansionProps = {
  player: Player;
  setPlayer: (fn: (p: Player) => Player) => void;
  playerMaxHp: number;
  shieldRef: React.RefObject<number>;
  npc: { x: number; y: number };
  freezeActionsUntilRef: React.RefObject<number>;
  disabledRef: React.RefObject<boolean>;
  isPausedRef: React.RefObject<boolean>;
  battleEndedRef: React.RefObject<boolean>;
  startSpecialIntro: (char: string, cb: () => void, ability: string) => void;
  setDelicia: (fn: (d: number) => number) => void;
  charges: number;
  chargesMax: number;
  /** Tamanho do sprite do personagem (o Machine Gama é um múltiplo dele). */
  playerSize: number;
};

/**
 * Expansão de Domínio do babidi: o Machine Gama entra andando, o jogador vai
 * até ele por conta própria, pula no topo e assume o controle (issue #707). O
 * domínio em si dura 8s, contados à parte.
 *
 * Pausa (menu aberto): a duração do domínio, o fade de quebra e a remoção do
 * Machine Gama explodido são timers pausáveis, e a coreografia de entrada não
 * avança — o domínio congela e retoma com o tempo que faltava.
 */
export function useBabidiDomainExpansion({
  player,
  setPlayer,
  playerMaxHp,
  shieldRef,
  freezeActionsUntilRef,
  disabledRef,
  isPausedRef,
  battleEndedRef,
  startSpecialIntro,
  setDelicia,
  charges,
  chargesMax,
  playerSize,
}: BabidiDomainExpansionProps): BabidiDomainExpansionApi {
  const [active, setActive] = useState(false);
  const [shattering, setShattering] = useState(false);
  const [machineGama, setMachineGama] = useState<MachineGamaState>(null);
  const [machineGamaShield, setMachineGamaShield] = useState(0);
  const activeRef = useRef(false);
  const { isMenuOpen, isMenuOpenRef } = useMenuPause();
  const timers = usePausableTimers(isMenuOpen);

  const chargesRef = useLatestRef(charges);
  const chargesMaxRef = useLatestRef(chargesMax);
  const setDeliciaRef = useLatestRef(setDelicia);

  const { usableRef } = useSkillGuard({
    player,
    character: "babidi",
    freezeActionsUntilRef,
    disabledRef,
    isPausedRef,
    battleEndedRef,
    extraCanUse: () =>
      chargesRef.current >= chargesMaxRef.current && !activeRef.current,
    extraCancel: () => !activeRef.current,
  });

  /** O jogador entrou no Machine Gama: a entidade solta vira a forma dele. */
  const takeControl = useStableCallback((x: number, y: number) => {
    setMachineGama(null);
    setPlayer((p) => ({
      ...p,
      x,
      y,
      velY: 0,
      state: "idle",
      machineGamaControl: true,
    }));
  });

  const { startBoarding, cancelBoarding } = useMachineGamaBoarding({
    player,
    setPlayer,
    setMachineGama,
    onBoarded: takeControl,
    freezeActionsUntilRef,
    isPausedRef: isMenuOpenRef,
    battleEndedRef,
    playerSize,
  });

  const breakMachineGama = useCallback(() => {
    cancelBoarding();
    setMachineGama((prev) => (prev ? { ...prev, state: "exploding" } : prev));
    shieldRef.current = 0;
    setMachineGamaShield(0);
    // Jogador pula saindo de cima do Machine Gama.
    setPlayer((p) => ({ ...p, state: "jump" }));
    // Após a explosão, fade-out e remoção.
    timers.schedule(() => {
      setMachineGama(null);
    }, 1200);
  }, [cancelBoarding, setPlayer, shieldRef, timers]);

  const press = useCallback(() => {
    if (activeRef.current) return;
    if (!usableRef.current) return;
    if (chargesRef.current < chargesMaxRef.current) return;

    setDeliciaRef.current(() => 0);
    activeRef.current = true;
    setActive(true);
    setShattering(false);
    const machineGamaHp =
      playerMaxHp * BabidiDomainConstants.MACHINE_GAMA_HP_MULTIPLIER;
    setMachineGamaShield(machineGamaHp);
    shieldRef.current = machineGamaHp;

    // A coreografia começa quando a apresentação da habilidade sai da tela.
    startSpecialIntro("babidi", startBoarding, "domainExpansion");

    // Duração do domínio: 8s. Ao fim, o domínio se desfaz (shattering), mas o
    // Machine Gama permanece em batalha em vez de desaparecer.
    timers.schedule(() => {
      setShattering(true);
      timers.schedule(() => {
        activeRef.current = false;
        setActive(false);
        setShattering(false);
      }, 1500);
    }, 8000);
  }, [
    usableRef,
    chargesRef,
    chargesMaxRef,
    setDeliciaRef,
    startSpecialIntro,
    startBoarding,
    playerMaxHp,
    shieldRef,
    timers,
  ]);

  return {
    domainExpansionActive: active,
    domainExpansionShattering: shattering,
    press,
    usable: usableRef.current,
    machineGama,
    machineGamaShield,
    machineGamaShieldRef: shieldRef,
    hitMachineGama: setMachineGamaShield,
    breakMachineGama,
    machineGamaControl: !!player.machineGamaControl,
  };
}
