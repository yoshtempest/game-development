import { useCallback, useEffect, useRef } from "react";
import { useSpecialIntro } from "@/hooks/battle/modals/specialIntro/useSpecialIntro";
import { useBattleCombatActions } from "@/hooks/battle/main/battleCombatActions/useBattleCombatActions";
import { gainAbilityCharge } from "@/gameRules/battle/special";
import { applyCooldownReduction } from "@/gameRules/battle/cooldownReduction";
import {
  KILLER_QUEEN_COOLDOWN_MS,
  KILLER_QUEEN_ENERGY_COST,
} from "@/data/characters/srGuaxinim/srGuaxinim";
import { STACK_EXPLOSION_COOLDOWN_MS } from "@/data/characters/laricell/laricell";
import {
  ABILITY_COOLDOWN_TICK_MS,
  useCooldownPauseTick,
} from "@/hooks/battle/utilities/useCooldowns";
import type { BattleCombatProps } from "@/hooks/battle/main/battleCore/types";
import { clearGameInterval, setGameInterval } from "@/utils/gameTicker";
import { useEagerState } from "@/hooks/useEagerState";
import type { BattleCoreResult } from "./types";

type Params = {
  core: BattleCoreResult;
  props: BattleCombatProps;
  handleSpecialHit: ReturnType<
    typeof useBattleCombatActions
  >["handleSpecialHit"];
  startSpecialIntro: ReturnType<typeof useSpecialIntro>["startSpecialIntro"];
};

/** Habilidade ativa do SrGuaxinim e da Laricell: disparo, intro e recarga. */
export function useCombatActiveAbility({
  core,
  props,
  handleSpecialHit,
  startSpecialIntro,
}: Params) {
  const {
    startAbility,
    freezeActionsUntilRef,
    isGrabbedRef,
    grabFlippedRef,
    player,
    battle,
  } = core;
  const { isPausedRef, battleManaRef } = props;

  // ── Habilidades ativas do SrGuaxinim e da Laricell ──────────────────────────
  // Cada uma tem o próprio botão e cooldown e reaproveita o pipeline genérico
  // da habilidade ativa (os estados `preAbility`/`ability` e o
  // `handleSpecialHit`). O dano especial também é usado pelas esferas do
  // Natsuki, mas aquelas têm estados próprios (`sphereCast`…) — nenhum
  // personagem ganha mais uma habilidade "special" genérica.

  const activateSrGuaxinimKillerQueen = useCallback(() => {
    // O SrGuaxinim não dá o golpe no press: `useSrGuaxinimKillerQueen` dispara quando o
    // estado entra em `preAbility`.
    startAbility();
  }, [startAbility]);

  const activateLaricellExplosion = useCallback(() => {
    // A Laricell dá o golpe na hora (dano `stacks * 5` + explosão), como fazia
    // a habilidade antiga quando não havia override de fluxo.
    startAbility();
    handleSpecialHit();
  }, [startAbility, handleSpecialHit]);

  const [activeAbilityRemaining, setActiveAbilityRemaining] = useEagerState(0);
  const activeAbilityReadyAtRef = useRef(0);

  const openActiveAbility = useCallback(() => {
    if (freezeActionsUntilRef.current > Date.now()) return;
    if (isGrabbedRef.current && grabFlippedRef.current) return;
    if (activeAbilityReadyAtRef.current > Date.now()) return;

    const activate =
      player.character === "srGuaxinim"
        ? activateSrGuaxinimKillerQueen
        : player.character === "laricell"
          ? activateLaricellExplosion
          : null;
    if (!activate) return;

    // A Killer Queen paga a Energia espiritual do SrGuaxinim; a Explosão de
    // Stacks da Laricell continua sem custo de mana.
    const energyCost =
      player.character === "srGuaxinim" ? KILLER_QUEEN_ENERGY_COST : 0;
    const mana = battleManaRef.current;
    if (energyCost > 0 && (!mana || mana.playerMana < energyCost)) return;

    // `startSpecialIntro` devolve false só quando já existe um intro em
    // andamento (nesse caso o onActivate nunca roda): o cooldown não arma,
    // senão a habilidade sumiria junto com o cooldown pago.
    // A Killer Queen tem fundo próprio em `habilities/bitesTheDust/`; sem a
    // pasta o intro procura um `specialBackground.webp` que não existe.
    const introAbility =
      player.character === "srGuaxinim" ? "bitesTheDust" : undefined;
    const started = startSpecialIntro(player.character, activate, introAbility);
    if (!started) return;
    if (energyCost > 0) battleManaRef.current?.consumeMana(energyCost);
    const cooldownMs = applyCooldownReduction(
      player.character === "srGuaxinim"
        ? KILLER_QUEEN_COOLDOWN_MS
        : STACK_EXPLOSION_COOLDOWN_MS,
      battle.char.stats.cooldownReduction,
    );
    activeAbilityReadyAtRef.current = Date.now() + cooldownMs;
    setActiveAbilityRemaining(cooldownMs / 1000);
    // Habilidade ativa usada: a barra da Expansão de Domínio rende +5.
    battle.setDelicia((d) => gainAbilityCharge(d, battle.hitsToSpecial));
  }, [
    battleManaRef,
    freezeActionsUntilRef,
    isGrabbedRef,
    grabFlippedRef,
    player.character,
    activateSrGuaxinimKillerQueen,
    activateLaricellExplosion,
    startSpecialIntro,
    battle,
    setActiveAbilityRemaining,
  ]);

  // Tick do cooldown restante do botão de habilidade ativa (mesmo intervalo
  // dos cooldowns do marshadow). Com o menu de batalha aberto o cooldown
  // congela: a batalha pausada não regenera habilidade.
  const activeAbilityCooldownTick = useCooldownPauseTick({
    readyAtRef: activeAbilityReadyAtRef,
    isPausedRef,
  });

  useEffect(() => {
    const id = setGameInterval(() => {
      if (!activeAbilityCooldownTick()) return;
      setActiveAbilityRemaining(
        Math.max(0, (activeAbilityReadyAtRef.current - Date.now()) / 1000),
      );
    }, ABILITY_COOLDOWN_TICK_MS);
    return () => clearGameInterval(id);
  }, [activeAbilityCooldownTick, setActiveAbilityRemaining]);

  return { openActiveAbility, activeAbilityRemaining };
}
