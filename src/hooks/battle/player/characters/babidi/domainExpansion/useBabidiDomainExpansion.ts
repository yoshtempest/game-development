import { useCallback, useEffect, useRef, useState } from "react";

import { useLatestRef } from "@/hooks/useLatestRef";
import { useStableCallback } from "@/hooks/useStableCallback";
import { clampX } from "@/gameRules/movement/clampX";
import { BabidiDomainConstants } from "@/data/characters/babidi";
import { useSkillGuard } from "@/hooks/battle/player/characters/skillGuard/useSkillGuard";
import { useMenuPause } from "@/hooks/battle/utilities/useMenuPause";
import { usePausableTimers } from "@/hooks/battle/utilities/pausableTimers/usePausableTimers";

import { useMachineGamaBoarding } from "./useMachineGamaBoarding";
import { clearGameInterval, setGameInterval } from "@/utils/gameTicker";

export type MachineGamaState = {
  x: number;
  y: number;
  state:
    "walk" | "entering" | "idle" | "attack" | "run" | "falling" | "exploding" | "shattered";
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
  /** `selfDestruct`: acionada pelo jogador, com a explosão mais forte (#518). */
  breakMachineGama: (selfDestruct?: boolean) => void;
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
  /** Explosão final do Machine Gama, no ponto em que ele estava. */
  onBlast: (at: { x: number; y: number }, selfDestruct: boolean) => void;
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
  npc,
  freezeActionsUntilRef,
  disabledRef,
  isPausedRef,
  battleEndedRef,
  startSpecialIntro,
  setDelicia,
  charges,
  chargesMax,
  playerSize,
  onBlast,
}: BabidiDomainExpansionProps): BabidiDomainExpansionApi {
  const [active, setActive] = useState(false);
  const [shattering, setShattering] = useState(false);
  const [machineGama, setMachineGama] = useState<MachineGamaState>(null);
  const [machineGamaShield, setMachineGamaShield] = useState(0);
  const activeRef = useRef(false);
  const explodingRef = useRef(false);
  /** Lado do salto de saída: -1 esquerda, 1 direita. */
  const dismountRef = useRef(-1);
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

  /**
   * O Machine Gama explode: quem estava em cima pula fora e os dois voltam a
   * ser entidades separadas (issue #711). A entidade solta nasce onde a forma
   * controlada estava, então a explosão acontece no lugar certo.
   */
  const breakMachineGama = useStableCallback((selfDestruct = false) => {
    if (explodingRef.current) return;
    explodingRef.current = true;
    cancelBoarding();
    shieldRef.current = 0;
    setMachineGamaShield(0);

    const riding = !!player.machineGamaControl;
    setMachineGama((prev) => {
      const at = riding ? player : prev;
      return at ? { x: at.x, y: at.y, state: "exploding" } : null;
    });
    if (riding) {
      // Para longe do inimigo principal, sem sair da arena.
      const away = player.x <= npc.x ? -1 : 1;
      dismountRef.current = away;
      setPlayer((p) => ({
        ...p,
        machineGamaControl: false,
        machineGamaThrusters: false,
        velY: -BabidiDomainConstants.DISMOUNT_JUMP_FORCE,
        state: "jump",
      }));
    }

    const at = riding ? player : machineGama;
    const blastAt = at ? { x: at.x, y: at.y } : null;
    timers.schedule(() => {
      // Explosão final: dano em área e o sprite vira estilhaços (issue #710).
      setMachineGama((prev) => (prev ? { ...prev, state: "shattered" } : prev));
      if (blastAt && !battleEndedRef.current) {
        onBlast(blastAt, selfDestruct);
      }
      timers.schedule(() => {
        explodingRef.current = false;
        setMachineGama(null);
      }, BabidiDomainConstants.SHATTER_MS);
    }, BabidiDomainConstants.EXPLOSION_MS);
  });

  // Deslocamento lateral do salto de saída, enquanto o jogador está no ar.
  const airborne = player.y < player.groundY || player.velY < 0;
  const exploding =
    machineGama?.state === "exploding" || machineGama?.state === "shattered";
  useEffect(() => {
    if (!exploding || !airborne) return;
    const id = setGameInterval(() => {
      if (isMenuOpenRef.current) return;
      const step = dismountRef.current * BabidiDomainConstants.DISMOUNT_STEP_PX;
      setPlayer((p) => ({ ...p, x: clampX(p.x + step) }));
    }, 30);
    return () => clearGameInterval(id);
  }, [exploding, airborne, isMenuOpenRef, setPlayer]);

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
