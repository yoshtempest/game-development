import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import { useSkillGuard } from "@/hooks/battle/player/characters/skillGuard/useSkillGuard";
import { useLatestRef } from "@/hooks/useLatestRef";
import { useStableCallback } from "@/hooks/useStableCallback";
import { clampX } from "@/gameRules/movement/clampX";
import {
  getNearestEnemy,
  stepSpellEffect,
  type MageEffect,
  type MageEnemy,
  type SpellHit,
} from "@/gameRules/battle/mage/spellEffect";
import { MageConstants as C } from "@/data/characters/mage/constants";
import { isMageCharacter } from "@/data/characters/mage/elements";
import { getMageSpells, type MageSpell } from "@/data/characters/mage/spells";
import type { BattleBarrier } from "@/utils/types/battle/npcControl";
import { useSoulCapture } from "./useSoulCapture";
import { useSpellCooldowns } from "./useSpellCooldowns";
import type {
  MageSpellButtonState,
  MageSpellsApi,
  MageSpellsProps,
} from "./types";

/** Efeitos que aparecem no próprio mago só para mostrar que a magia saiu. */
const SELF_FLASH_SIZE = 220;
const PRISON_SIZE = 130;

/**
 * Motor das magias dos magos (issues #727 e #728).
 *
 * Um único tick move tudo que está em cena, conta recargas, velocidade e cura.
 * Conta em tempo de batalha: com o menu ou o seletor de elementos abertos, a
 * magia, a recarga e os bônus param juntos. O que cada magia faz sai do dado
 * (`SpellShape`); a posição e os acertos, de `stepSpellEffect`.
 */
export function useMageSpells({
  elements,
  player,
  setPlayer,
  npc,
  npcType,
  npcClass,
  summons,
  setSummons,
  battle,
  battleManaRef,
  cooldownReduction,
  canCaptureSoul,
  summonAlly,
  isPausedRef,
  freezeActionsUntilRef,
  disabledRef,
  battleEndedRef,
  barrierRef,
  npcBlindRef,
  npcRootedUntilRef,
  rootedSummonsUntilRef,
  npcStaggerRef,
  npcEnchantUntilRef,
  areaHit,
  playSound,
  onUsed,
}: MageSpellsProps): MageSpellsApi {
  const isMage = isMageCharacter(player.character);
  const [effects, setEffects] = useState<readonly MageEffect[]>([]);
  const effectsRef = useRef<readonly MageEffect[]>([]);
  const nextIdRef = useRef(1);
  const wallRef = useRef<BattleBarrier | null>(null);
  const swiftLeftRef = useRef(0);
  const healRef = useRef<{ spell: MageSpell; ms: number } | null>(null);

  const cooldowns = useSpellCooldowns(cooldownReduction);
  const soul = useSoulCapture({
    npcType,
    npcClass,
    npcHP: battle.npcHP,
    npcPhase: battle.npcPhase,
    enabled: canCaptureSoul,
  });

  const { usable, usableRef, shouldCancelRef } = useSkillGuard({
    player,
    character: isMage ? player.character : "camyKaze",
    freezeActionsUntilRef,
    disabledRef,
    isPausedRef,
    battleEndedRef,
  });

  const enemies = useMemo<readonly MageEnemy[]>(
    () => [
      ...(battle.npcHP > 0 ? [{ id: "main", x: npc.x, y: npc.y }] : []),
      ...summons
        .filter((s) => s.hp > 0 && !s.isDying)
        .map((s) => ({ id: s.id, x: s.x, y: s.y })),
    ],
    [battle.npcHP, npc.x, npc.y, summons],
  );
  const enemiesRef = useLatestRef(enemies);

  const update = useCallback((next: readonly MageEffect[]) => {
    if (next.length === 0 && effectsRef.current.length === 0) return;
    effectsRef.current = next;
    setEffects(next);
  }, []);

  /** Move inimigos por id; a arena limita o quanto cada um anda. */
  function moveEnemies(targets: readonly { id: string; x: number }[]) {
    const byId = new Map(targets.map((t) => [t.id, clampX(t.x)]));
    const mainX = byId.get("main");
    if (mainX !== undefined) npc.updateNpc({ x: mainX });
    setSummons((prev) =>
      prev.map((s) => {
        const x = byId.get(s.id);
        return x === undefined ? s : { ...s, x };
      }),
    );
  }

  function rootEnemy(enemy: MageEnemy, durationMs: number, stun: boolean) {
    const until = Date.now() + durationMs;
    if (enemy.id === "main") {
      npcRootedUntilRef.current = Math.max(npcRootedUntilRef.current, until);
      if (stun) npcStaggerRef.current = Math.max(npcStaggerRef.current, until);
      return;
    }
    rootedSummonsUntilRef.current = {
      ...rootedSummonsUntilRef.current,
      [enemy.id]: until,
    };
  }

  function damageEnemies(spell: MageSpell, targets: readonly MageEnemy[]) {
    if (spell.damage <= 0) return;
    const struck: MageEnemy[] = [];
    for (const enemy of targets) {
      // O golpe é de área e já pega quem está colado; repetir dobraria o dano.
      const covered = struck.some(
        (s) => Math.hypot(s.x - enemy.x, s.y - enemy.y) <= C.HIT_CLUSTER_PX,
      );
      if (covered) continue;
      struck.push(enemy);
      areaHit(spell.id, enemy.x, enemy.y, C.HIT_CLUSTER_PX, spell.damage);
    }
  }

  function applyHits(hits: readonly SpellHit[]) {
    const first = hits[0];
    if (!first) return;
    const { spell, dir } = first.effect;
    damageEnemies(
      spell,
      hits.map((hit) => hit.enemy),
    );
    if (spell.shape.kind === "wave") {
      const { push } = spell.shape;
      moveEnemies(
        hits.map(({ enemy }) => ({ id: enemy.id, x: enemy.x + dir * push })),
      );
    }
    playSound(spell.shape.kind === "strike" ? "explosion" : "impact");
  }

  function stopSwift() {
    swiftLeftRef.current = 0;
    setPlayer((p) => (p.swift ? { ...p, swift: false } : p));
  }

  function pulseHeal() {
    const heal = healRef.current;
    if (!heal) return;
    if (shouldCancelRef.current()) {
      healRef.current = null;
      return;
    }
    heal.ms += C.TICK_MS;
    if (heal.ms < C.HEAL_EVERY_MS) return;
    heal.ms = 0;
    const mana = battleManaRef.current;
    if (
      battle.playerHP >= battle.playerMaxHp ||
      (mana && !mana.consumeMana(heal.spell.cost))
    ) {
      healRef.current = null;
      return;
    }
    const amount = Math.max(1, Math.round(battle.playerMaxHp * C.HEAL_RATIO));
    battle.setPlayerHP((hp) => Math.min(battle.playerMaxHp, hp + amount));
    battle.spawnDamageNumber(amount, player.x, player.y - 40, "heal");
    poseCast();
  }

  const tick = useStableCallback(() => {
    if (battleEndedRef.current) {
      healRef.current = null;
      update([]);
      return;
    }
    if (isPausedRef.current) return;

    cooldowns.tick(C.TICK_MS);
    pulseHeal();

    if (swiftLeftRef.current > 0) {
      swiftLeftRef.current -= C.TICK_MS;
      if (swiftLeftRef.current <= 0) stopSwift();
    }

    const next: MageEffect[] = [];
    const hits: SpellHit[][] = [];
    for (const effect of effectsRef.current) {
      const step = stepSpellEffect(effect, enemiesRef.current);
      if (step.effect) next.push(step.effect);
      if (step.hits.length > 0) hits.push([...step.hits]);
    }
    update(next);
    hits.forEach(applyHits);

    const wallStanding = next.some((e) => e.spell.shape.kind === "wall");
    if (wallRef.current && !wallStanding) {
      if (barrierRef.current === wallRef.current) barrierRef.current = null;
      wallRef.current = null;
    }
  });

  useEffect(() => {
    if (!isMage) return;
    const id = setInterval(tick, C.TICK_MS);
    return () => clearInterval(id);
  }, [isMage, tick]);

  // Muralha e cegueira vivem em refs que a IA lê: sem isto passariam para a
  // próxima batalha.
  useEffect(() => {
    return () => {
      if (!wallRef.current) return;
      barrierRef.current = null;
      wallRef.current = null;
    };
  }, [barrierRef]);

  function poseCast() {
    setPlayer((p) => (p.mode === "battle" ? { ...p, state: "castMagic" } : p));
  }

  /** Põe a magia em cena. `delayMs` atrasa a entrada (disparos em sequência). */
  function spawn(
    spell: MageSpell,
    x: number,
    y: number,
    size: number,
    lifeMs: number,
    delayMs = 0,
  ): MageEffect {
    return {
      id: nextIdRef.current++,
      spell,
      elements,
      x,
      y,
      dir: player.battleDirection === "left" ? -1 : 1,
      size,
      lifeMs,
      ageMs: -delayMs,
      hitIds: [],
    };
  }

  /** Executa a magia; `null` = não havia alvo, então nada é cobrado. */
  function perform(spell: MageSpell): readonly MageEffect[] | null {
    const { shape } = spell;
    const dir = player.battleDirection === "left" ? -1 : 1;
    const ground = player.groundY;
    const hand = ground - C.HAND_HEIGHT_PX;
    const targets = enemiesRef.current;
    const flash = () => [
      spawn(spell, player.x, hand, SELF_FLASH_SIZE, C.LINGER_MS),
    ];

    switch (shape.kind) {
      case "projectile":
        return Array.from({ length: shape.count ?? 1 }, (_, index) =>
          spawn(
            spell,
            player.x + dir * C.SPAWN_OFFSET_PX,
            hand,
            shape.size,
            Infinity,
            index * C.SHOT_GAP_MS,
          ),
        );
      case "wave":
        return [spawn(spell, player.x, ground, shape.size, Infinity)];
      case "eruption":
      case "melee":
        return [
          spawn(
            spell,
            clampX(player.x + dir * shape.reach),
            ground,
            shape.radius * 2,
            C.WINDUP_MS + C.LINGER_MS,
          ),
        ];
      case "strike": {
        const target = getNearestEnemy(player.x, targets);
        if (!target) return null;
        return [
          spawn(
            spell,
            target.x,
            ground,
            shape.radius * 2,
            C.WINDUP_MS + C.LINGER_MS,
          ),
        ];
      }
      case "prison": {
        const target = getNearestEnemy(player.x, targets, C.PRISON_RANGE_PX);
        if (!target) return null;
        rootEnemy(target, shape.durationMs, !!shape.stun);
        damageEnemies(spell, [target]);
        return [
          spawn(spell, target.x, target.y, PRISON_SIZE, shape.durationMs),
        ];
      }
      case "freezeAll": {
        if (targets.length === 0) return null;
        for (const target of targets) rootEnemy(target, shape.durationMs, true);
        npcEnchantUntilRef.current.freeze = Math.max(
          npcEnchantUntilRef.current.freeze,
          Date.now() + shape.durationMs,
        );
        damageEnemies(spell, targets);
        return targets.map((target) =>
          spawn(spell, target.x, target.y, PRISON_SIZE, shape.durationMs),
        );
      }
      case "shove": {
        if (targets.length === 0) return null;
        damageEnemies(spell, targets);
        moveEnemies(
          targets.map((target) => {
            const side = target.x >= player.x ? 1 : -1;
            const gap = Math.abs(target.x - player.x);
            // O puxão para na frente do mago, sem atravessá-lo; quem já está
            // mais perto que isso fica onde está.
            const nextGap =
              shape.distance < 0
                ? Math.min(gap, Math.max(C.PULL_STOP_PX, gap + shape.distance))
                : gap + shape.distance;
            return { id: target.id, x: player.x + side * nextGap };
          }),
        );
        return flash();
      }
      case "blind": {
        const blind = {
          until: Date.now() + shape.durationMs,
          missChance: shape.missChance,
        };
        npcBlindRef.current = blind;
        battle.summonsPetBlindRef.current = {
          ...battle.summonsPetBlindRef.current,
          ...Object.fromEntries(summons.map((s) => [s.id, blind])),
        };
        for (const target of targets) {
          battle.spawnDamageNumber(0, target.x, target.y, "blind");
        }
        return flash();
      }
      case "haste":
        swiftLeftRef.current = shape.durationMs;
        setPlayer((p) => ({ ...p, swift: true }));
        return flash();
      case "armor": {
        const amount = Math.round(battle.playerMaxHp * shape.shieldRatio);
        battle.setPlayerShield((shield) => shield + amount);
        return flash();
      }
      case "wall": {
        const x = clampX(player.x + dir * C.WALL_OFFSET_PX);
        // Sem prazo de relógio: quem derruba é o fim do efeito, que para com
        // o menu aberto.
        const wall: BattleBarrier = {
          x,
          halfWidth: C.WALL_HALF_WIDTH_PX,
          until: Infinity,
        };
        wallRef.current = wall;
        barrierRef.current = wall;
        return [
          spawn(spell, x, ground, C.WALL_HALF_WIDTH_PX * 2, shape.durationMs),
        ];
      }
      case "turret":
        return [
          spawn(
            spell,
            clampX(player.x + dir * C.TURRET_OFFSET_PX),
            ground,
            shape.radius * 2,
            shape.durationMs,
          ),
        ];
      case "captureSoul":
        if (soul.markBlock || battle.npcHP <= 0) return null;
        soul.mark();
        return flash();
      case "necromancy":
        if (!soul.soul || soul.used) return null;
        soul.spend();
        summonAlly(soul.soul);
        return flash();
      case "channelHeal":
        return null;
    }
  }

  const cast = useStableCallback((spell: MageSpell) => {
    if (!isMage || !usableRef.current || !cooldowns.isReady(spell.id)) return;
    const mana = battleManaRef.current;
    if (mana && mana.playerMana < spell.cost) return;
    const spawned = perform(spell);
    if (!spawned) return;
    mana?.consumeMana(spell.cost);
    // A muralha nova substitui a antiga: só existe uma barreira por vez.
    const kept =
      spell.shape.kind === "wall"
        ? effectsRef.current.filter((e) => e.spell.shape.kind !== "wall")
        : effectsRef.current;
    update([...kept, ...spawned]);
    cooldowns.arm(spell.id);
    playSound(spell.shape.kind === "wall" ? "shieldStack" : "whooshWind");
    onUsed();
    poseCast();
  });

  const startHeal = useStableCallback((spell: MageSpell) => {
    if (!isMage || !usableRef.current) return;
    healRef.current = { spell, ms: 0 };
    poseCast();
  });

  const stopHeal = useCallback(() => {
    healRef.current = null;
  }, []);

  function getBlock(spell: MageSpell): string | undefined {
    switch (spell.shape.kind) {
      case "captureSoul":
        return soul.markBlock;
      case "necromancy":
        if (!soul.soul) return "Capture uma alma antes de usar a Necromancia.";
        return soul.used ? "A Necromancia só pode ser usada uma vez." : undefined;
      case "channelHeal":
        return battle.playerHP >= battle.playerMaxHp
          ? "Sua vida já está cheia."
          : undefined;
      default:
        return undefined;
    }
  }

  const mana = battleManaRef.current?.playerMana ?? Infinity;
  const buttons = isMage
    ? getMageSpells(elements).map((spell): MageSpellButtonState => {
        const remaining = cooldowns.remaining(spell.id);
        const reason = getBlock(spell);
        // Segurar a cura mantém a pose que normalmente trava as magias.
        const free = usable || spell.shape.kind === "channelHeal";
        return {
          spell,
          remaining,
          reason,
          usable: free && !reason && remaining <= 0 && mana >= spell.cost,
        };
      })
    : [];

  const visual = useMemo(
    () => ({ effects, soulMarked: soul.marked }),
    [effects, soul.marked],
  );

  return { buttons, cast, startHeal, stopHeal, visual };
}
