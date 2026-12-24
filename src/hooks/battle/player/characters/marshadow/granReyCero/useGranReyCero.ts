import type { Props, GranReyCeroApi } from "./types";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import { useLatestRef } from "@/hooks/useLatestRef";
import { useSoundEffects } from "@/contexts/SoundEffectsContext";
import { SPECIAL_INTRO_DURATION } from "@/hooks/battle/modals/specialIntro/useSpecialIntro";
import { useSettings } from "@/hooks/settings/useSetting";
import { ALL_PREDICATES } from "@/gameRules/battle/playerStates";
import { clampX } from "@/gameRules/movement/clampX";
import { combatService } from "@/services/combat";
import type { DamageArmor } from "@/utils/types/battle/damageKind";
import { getAbilityDamageType } from "@/data/characters/abilities";

import { useSkillGuard } from "@/hooks/battle/player/characters/skillGuard/useSkillGuard";
import { useMenuPause } from "@/hooks/battle/utilities/useMenuPause";
import { usePausableTimers } from "@/hooks/battle/utilities/pausableTimers/usePausableTimers";
import {
  ABILITY_COOLDOWN_TICK_MS,
  useCooldownPauseTick,
} from "@/hooks/battle/utilities/useCooldowns";

import {
  GRAN_REY_CERO_COOLDOWN_MS,
  GRAN_REY_CERO_DAMAGE_RATIO,
  GRAN_REY_CERO_FADE_OUT_MS,
  GRAN_REY_CERO_LOCK_WINDOW_MS,
  GRAN_REY_CERO_MAX_TICKS,
  GRAN_REY_CERO_PUSH_PX,
  GRAN_REY_CERO_REIRYOKU_COST,
  GRAN_REY_CERO_TICK_MS,
  GRAN_REY_CERO_TRAVEL_MS,
} from "@/data/characters/marshadow/granReyCero";
import { applyCooldownReduction } from "@/gameRules/battle/cooldownReduction";
import { accumulateVampirism } from "@/gameRules/battle/vampirism/accumulateVampirism";
import {
  granReyCeroDistance,
  granReyCeroHits,
  type GranReyCeroEffect,
} from "@/gameRules/battle/characters/marshadow/granReyCero";
import { clearGameInterval, setGameInterval } from "@/utils/gameTicker";
import { useEagerState } from "@/hooks/useEagerState";

/** Natureza do corte pelo registro de habilidades (o GameData e o hook concordam). */
const GRAN_REY_CERO_DAMAGE_KIND = getAbilityDamageType("granReyCero");

/**
 * "Gran Rey Cero" do marshadow: o `press` abre o `SpecialIntro` (background
 * `habilities/granReyCero/` por 1s em slow-motion, com o personagem travado) e,
 * ao fim do intro, a lâmina nasce no personagem e corre 500px na direção em que
 * ele mira, com orçamento de 2s. Ao encostar num inimigo ela para de correr e
 * passa a rastejar devagar, aplicando 5% do dano base a cada 200ms em TODO
 * inimigo num raio de 50px da ponta de corte (não só no alvo: quem a lâmina
 * atravessa também sangra) e empurrando 5px para longe do jogador. As 10
 * instâncias fecham a lâmina; se ela perder o alvo antes, o orçamento de 2s
 * volta a correr e ela retoma o caminho até o fim.
 *
 * O movimento é por quadro (`requestAnimationFrame`) e não por `setInterval`
 * como o laser: aqui a posição precisa ser contínua, e o dano continua
 * atrelado a um acumulador de 200ms dentro do mesmo quadro.
 *
 * Pausa (menu aberto): o quadro segue agendado mas não avança, e o relógio do
 * quadro (`lastFrameRef`) é reancorado a cada volta — senão o primeiro quadro
 * depois do unpause receberia a pausa inteira como `dt`, estouraria o
 * orçamento de 2s e a lâmina sumiria sem acertar. O fade-out usa timer
 * pausável pelo mesmo motivo.
 */
export function useGranReyCero({
  player,
  setPlayer,
  char,
  playerClass,
  npcArmor,
  npc,
  summons,
  setSummons,
  setNpcHP,
  vampirism,
  playerMaxHp,
  setPlayerHP,
  giveSummonRewards,
  spawnDamageNumber,
  registerHitRef,
  freezeActionsUntilRef,
  isPausedRef,
  isMenuOpenRef,
  battleEndedRef,
  disabledRef,
  startSpecialIntro,
  playSound,
  onUsed,
  cooldownReduction,
  energy,
  spendEnergy,
}: Props): GranReyCeroApi {
  const { stopSound } = useSoundEffects();
  const { isMenuOpen } = useMenuPause();
  const fadeTimers = usePausableTimers(isMenuOpen);
  const { showAbilityIntro } = useSettings();
  const [effect, setEffect] = useState<GranReyCeroEffect | null>(null);
  const [remaining, setRemaining] = useEagerState(0);

  const activeRef = useRef(false);
  const readyAtRef = useRef(0);
  const cooldownReductionRef = useLatestRef(cooldownReduction);
  const onUsedRef = useLatestRef(onUsed);
  const spendEnergyRef = useLatestRef(spendEnergy);
  const rafRef = useRef<number | null>(null);
  const lastFrameRef = useRef(0);
  const fadingRef = useRef(false);
  /** Tempo acumulado correndo (sem alvo) e rastejando (com alvo), em ms. */
  const travelMsRef = useRef(0);
  const creepMsRef = useRef(0);
  /** Acumulador do tick de dano e contador de instâncias já aplicadas. */
  const tickAccRef = useRef(0);
  const ticksRef = useRef(0);
  /** Dano fracionário que ainda não virou inteiro. */
  const accRef = useRef(0);
  /**
   * Dano mitigado ainda não convertido em cura. Com dano base
   * baixo ou vampirismo pequeno, a cura de um tick fica abaixo de 0.5 e o
   * arredondamento por tick a zerava. Ver
   * `accumulateVampirism` (issue #398).
   */
  const vampDamageAccRef = useRef(0);
  /** Origem/direção do corte, fixadas no disparo. */
  const originXRef = useRef(0);
  const tipYRef = useRef(0);
  const dirXRef = useRef(1);

  const playerRef = useLatestRef(player);
  const npcRef = useLatestRef(npc);
  const summonsRef = useLatestRef(summons);
  const effectRef = useLatestRef(effect);

  const baseDamage = useMemo(
    () => combatService.calculatePlayerDamage(char.stats.strength, playerClass),
    [char.stats.strength, playerClass],
  );
  const baseDamageRef = useLatestRef(baseDamage);
  const npcArmorRef = useLatestRef(npcArmor);

  const { usableRef, shouldCancelRef } = useSkillGuard({
    player,
    character: "marshadow",
    freezeActionsUntilRef,
    disabledRef,
    isPausedRef,
    battleEndedRef,
    extraCanUse: () =>
      readyAtRef.current <= Date.now() &&
      !activeRef.current &&
      (energy ?? GRAN_REY_CERO_REIRYOKU_COST) >= GRAN_REY_CERO_REIRYOKU_COST,
  });

  const clearTimers = useCallback(() => {
    if (rafRef.current != null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    fadeTimers.clear();
    fadingRef.current = false;
  }, [fadeTimers]);

  /** Encerra a lâmina e restaura o idle. */
  const finish = useCallback(() => {
    activeRef.current = false;
    stopSound("getsugaTenshou");
    clearTimers();
    travelMsRef.current = 0;
    creepMsRef.current = 0;
    tickAccRef.current = 0;
    ticksRef.current = 0;
    accRef.current = 0;
    vampDamageAccRef.current = 0;
    setEffect(null);
    setPlayer((p) =>
      p.mode !== "battle" || !ALL_PREDICATES.isGranReyCero(p.state)
        ? p
        : { ...p, state: "idle" },
    );
  }, [clearTimers, setPlayer, stopSound]);

  const finishRef = useLatestRef(finish);

  /**
   * Fase final: a lâmina para de machucar e de se mexer, e o fade-out roda
   * sozinho até o `finish`. Precisa existir separada do `finish` porque o
   * `finish` já derruba o estado do player (a sprite some junto com a lâmina).
   */
  const beginFade = useCallback(() => {
    if (fadingRef.current) return;
    fadingRef.current = true;
    if (rafRef.current != null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    const blade = effectRef.current;
    if (blade) {
      setEffect({ ...blade, fading: true });
    }
    fadeTimers.schedule(() => finishRef.current(), GRAN_REY_CERO_FADE_OUT_MS);
  }, [effectRef, fadeTimers, finishRef]);

  const beginFadeRef = useLatestRef(beginFade);

  /** Uma instância de dano: 5% do base em todo inimigo no raio, + empurrão. */
  const applyTick = useCallback(() => {
    const blade = effectRef.current;
    if (!blade || blade.fading) return;

    accRef.current += baseDamageRef.current * GRAN_REY_CERO_DAMAGE_RATIO;
    const applied = Math.floor(accRef.current);
    if (applied < 1) return;
    accRef.current -= applied;

    const push = blade.dirX * GRAN_REY_CERO_PUSH_PX;

    /** Cura em lote pelo funil único: ver `vampDamageAccRef`. */
    const healFromHit = (dealt: number) => {
      vampDamageAccRef.current = accumulateVampirism({
        pending: vampDamageAccRef.current,
        damage: dealt,
        source: "other",
        vampirism,
        playerMaxHp,
        setPlayerHP,
      });
    };

    // NPC principal.
    const mainNpc = npcRef.current;
    if (granReyCeroHits(blade.tipX, blade.tipY, mainNpc.x, mainNpc.y)) {
      // O corte passa pela mesma redução das outras habilidades: o dano bruto
      // acima é só o acumulador do tick.
      const dmg = combatService.applyArmor(
        applied,
        GRAN_REY_CERO_DAMAGE_KIND,
        npcArmorRef.current,
      );
      setNpcHP((hp) => Math.max(0, hp - dmg));
      spawnDamageNumber(dmg, mainNpc.x, mainNpc.y, "npc");
      registerHitRef.current?.(dmg);
      healFromHit(dmg);
      mainNpc.updateNpc({ x: clampX(mainNpc.x + push) });
    }

    // Summons: mesmo corte/empurrão; kill vira recompensa rare.
    let changed = false;
    let killed = false;
    const nextSummons = summonsRef.current.map((s) => {
      if (s.isDying || !granReyCeroHits(blade.tipX, blade.tipY, s.x, s.y)) {
        return s;
      }
      changed = true;
      const dmg = combatService.applyArmor(
        applied,
        GRAN_REY_CERO_DAMAGE_KIND,
        s.armor as DamageArmor,
      );
      const newHp = Math.max(0, s.hp - dmg);
      spawnDamageNumber(dmg, s.x, s.y, "summon");
      registerHitRef.current?.(dmg);
      healFromHit(dmg);
      if (newHp <= 0) {
        killed = true;
        return null;
      }
      return { ...s, hp: newHp, x: clampX(s.x + push) };
    });
    if (changed) {
      setSummons(nextSummons.filter((s): s is SummonedNpc => s != null));
    }
    if (killed) {
      giveSummonRewards("rare");
    }
  }, [
    baseDamageRef,
    effectRef,
    giveSummonRewards,
    npcArmorRef,
    npcRef,
    playerMaxHp,
    registerHitRef,
    setNpcHP,
    setPlayerHP,
    setSummons,
    spawnDamageNumber,
    summonsRef,
    vampirism,
  ]);

  const applyTickRef = useLatestRef(applyTick);

  /** Há inimigo perto da ponta de corte? Decide entre correr e rastejar. */
  const hasTarget = useCallback(() => {
    const blade = effectRef.current;
    if (!blade) return false;
    const mainNpc = npcRef.current;
    if (granReyCeroHits(blade.tipX, blade.tipY, mainNpc.x, mainNpc.y)) {
      return true;
    }
    return summonsRef.current.some(
      (s) => !s.isDying && granReyCeroHits(blade.tipX, blade.tipY, s.x, s.y),
    );
  }, [effectRef, npcRef, summonsRef]);

  const hasTargetRef = useLatestRef(hasTarget);

  /**
   * Ponteiro estável para o quadro atual. A função de quadro precisa reentrar
   * em si mesma (`requestAnimationFrame`) mas ainda ler os callbacks mais
   * recentes, então ela lê deste ref em vez de se referenciar direto — o que
   * tornaria a dependência circular. O ref nasce como no-op e é reescrito a
   * cada render, que é o mesmo truque do `useLatestRef`.
   */
  const frameRef = useLatestRef<() => void>(() => {});

  const frame = useCallback(() => {
    if (shouldCancelRef.current()) {
      finishRef.current();
      return;
    }

    if (isMenuOpenRef.current) {
      lastFrameRef.current = Date.now();
      rafRef.current = requestAnimationFrame(frameRef.current);
      return;
    }

    const now = Date.now();
    const dt = now - lastFrameRef.current;
    lastFrameRef.current = now;

    const locked = hasTargetRef.current();

    // O orçamento de 2s só corre enquanto não há alvo; encostado, o tempo
    // vira rastejo. É isso que faz a lâmina "colar" no inimigo.
    if (locked) {
      creepMsRef.current += dt;
    } else {
      travelMsRef.current += dt;
      // Sem alvo não há dano: zera o acumulador para as instâncias
      // continuarem de 200 em 200 quando o corte voltar a encostar.
      tickAccRef.current = 0;
    }

    const distance = granReyCeroDistance(
      travelMsRef.current,
      creepMsRef.current,
    );
    const dirX = dirXRef.current;
    setEffect({
      tipX: originXRef.current + dirX * distance,
      tipY: tipYRef.current,
      dirX,
      fading: false,
    });

    if (locked) {
      tickAccRef.current += dt;
      if (tickAccRef.current >= GRAN_REY_CERO_TICK_MS) {
        tickAccRef.current -= GRAN_REY_CERO_TICK_MS;
        applyTickRef.current();
        ticksRef.current += 1;
        if (ticksRef.current >= GRAN_REY_CERO_MAX_TICKS) {
          beginFadeRef.current();
          return;
        }
      }
    } else if (travelMsRef.current >= GRAN_REY_CERO_TRAVEL_MS) {
      // Percurso cumprido sem alvo: a lâmina some ao chegar no fim.
      beginFadeRef.current();
      return;
    }

    // Após o disparo inicial, o jogador pode se mover livremente.
    // A trava inicial do `fire` (GRAN_REY_CERO_LOCK_WINDOW_MS) já cobriu o
    // começo da animação; não estendemos mais a trava a cada quadro.
    rafRef.current = requestAnimationFrame(frameRef.current);
  }, [
    applyTickRef,
    beginFadeRef,
    finishRef,
    frameRef,
    hasTargetRef,
    isMenuOpenRef,
    shouldCancelRef,
  ]);

  frameRef.current = frame;

  /** Lança a lâmina: fixas origem/direção, troca o sprite e inicia o quadro. */
  const fire = useCallback(() => {
    // O intro (1s) terminou em pausa/fim de batalha: o cooldown já foi gasto no
    // `press`, mas a lâmina não sai.
    if (shouldCancelRef.current()) {
      activeRef.current = false;
      return;
    }

    const p = playerRef.current;
    // Direção do corte = direção de mira.
    const dirX = p.battleDirection === "left" ? -1 : 1;
    dirXRef.current = dirX;
    originXRef.current = p.x;
    tipYRef.current = p.y;
    travelMsRef.current = 0;
    creepMsRef.current = 0;
    tickAccRef.current = 0;
    ticksRef.current = 0;
    accRef.current = 0;
    vampDamageAccRef.current = 0;
    lastFrameRef.current = Date.now();

    setEffect({ tipX: p.x, tipY: p.y, dirX, fading: false });
    setPlayer((pp) =>
      pp.mode !== "battle" ? pp : { ...pp, state: "granReyCero" },
    );

    freezeActionsUntilRef.current = Math.max(
      freezeActionsUntilRef.current,
      Date.now() + GRAN_REY_CERO_LOCK_WINDOW_MS,
    );

    clearTimers();
    rafRef.current = requestAnimationFrame(frameRef.current);
  }, [
    clearTimers,
    frameRef,
    freezeActionsUntilRef,
    playerRef,
    setPlayer,
    shouldCancelRef,
  ]);

  const fireRef = useLatestRef(fire);

  const press = useCallback(() => {
    if (activeRef.current) return;
    if (!usableRef.current) return;
    if (!spendEnergyRef.current(GRAN_REY_CERO_REIRYOKU_COST)) return;

    onUsedRef.current?.();
    activeRef.current = true;
    // O cooldown começa no `press`: o intro (1s em slow-motion) já é parte do
    // custo da habilidade, mesmo com a lâmina saindo depois.
    const cooldownMs = applyCooldownReduction(
      GRAN_REY_CERO_COOLDOWN_MS,
      cooldownReductionRef.current,
    );
    readyAtRef.current = Date.now() + cooldownMs;
    setRemaining(cooldownMs / 1000);

    // Toca o som do Getsuga Tenshou junto com o specialIntro, antes mesmo do
    // personagem trocar para o sprite granReyCero.
    playSound("getsugaTenshou");

    // O lock do intro segura o personagem antes da lâmina (senão ele andaria
    // ou viraria de lado durante o slow-motion e o corte sairia na direção
    // errada). Com o intro desligado na config não há nada para segurar: a
    // lâmina sai na hora e o próprio `fire` trava o player durante o corte.
    if (showAbilityIntro) {
      freezeActionsUntilRef.current = Math.max(
        freezeActionsUntilRef.current,
        Date.now() + SPECIAL_INTRO_DURATION,
      );
    }

    // O specialIntro (1s) mostra o background da habilidade; a lâmina entra
    // logo depois. Se já houver um intro em andamento o callback não roda,
    // então o corte acontece na hora.
    if (
      !startSpecialIntro("marshadow", () => fireRef.current(), "granReyCero")
    ) {
      fireRef.current();
    }
  }, [
    usableRef,
    spendEnergyRef,
    onUsedRef,
    cooldownReductionRef,
    setRemaining,
    playSound,
    showAbilityIntro,
    startSpecialIntro,
    freezeActionsUntilRef,
    fireRef,
  ]);

  // Tick do cooldown restante do botão (20s). Com o menu de batalha aberto o
  // cooldown congela: a batalha pausada não regenera habilidade.
  const cooldownTick = useCooldownPauseTick({ readyAtRef, isPausedRef });

  useEffect(() => {
    const id = setGameInterval(() => {
      if (!cooldownTick()) return;
      setRemaining(Math.max(0, (readyAtRef.current - Date.now()) / 1000));
    }, ABILITY_COOLDOWN_TICK_MS);
    return () => clearGameInterval(id);
  }, [cooldownTick, setRemaining]);

  useEffect(() => {
    return () => {
      clearTimers();
      stopSound("getsugaTenshou");
      activeRef.current = false;
    };
  }, [clearTimers, stopSound]);

  return { effect, press, usable: usableRef.current, remaining };
}
