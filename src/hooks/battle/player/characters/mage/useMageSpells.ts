import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import { useSkillGuard } from "@/hooks/battle/player/characters/skillGuard/useSkillGuard";
import { useLatestRef } from "@/hooks/useLatestRef";
import { useStableCallback } from "@/hooks/useStableCallback";
import { clampX } from "@/gameRules/movement/clampX";
import {
  getNearestEnemy,
  isBarrierEffect,
  stepSpellEffect,
  type MageEffect,
  type MageEnemy,
  type SpellHit,
} from "@/gameRules/battle/mage/spellEffect";
import { MageConstants as C } from "@/data/characters/mage/constants";
import {
  DARKUS_MIND_EFFECTS,
  ELEMENT_PROPERTIES,
  type ElementTargetEffect,
} from "@/data/characters/mage/elementProperties";
import {
  isMageCharacter,
  type MageElement,
} from "@/data/characters/mage/elements";
import { applyTime } from "@/gameRules/battle/time";
import { getMageSpells, type MageSpell } from "@/data/characters/mage/spells";
import {
  SPELL_LEVELS,
  type SpellLevel,
} from "@/data/characters/mage/spellLevels";
import { getSpellCost, scaleSpell } from "@/gameRules/battle/mage/spellLevel";
import type { BattleBarrier } from "@/utils/types/battle/npcControl";
import { useSoulCapture } from "./useSoulCapture";
import { useSpellCharges } from "./useSpellCharges";
import type {
  MageSpellButtonState,
  MageSpellsApi,
  MageSpellsProps,
} from "./types";
import { clearGameInterval, setGameInterval } from "@/utils/gameTicker";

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
  npcMindRef,
  timeRef,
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

  const charges = useSpellCharges(cooldownReduction);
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

  function blindEnemies(
    targets: readonly MageEnemy[],
    durationMs: number,
    missChance: number,
  ) {
    const until = Date.now() + durationMs;
    for (const target of targets) {
      // O raio é da fumaça da laricell; a cegueira da magia segue o inimigo.
      const blind = { until, missChance, x: target.x, radius: Infinity };
      if (target.id === "main") npcBlindRef.current = blind;
      else {
        battle.summonsPetBlindRef.current = {
          ...battle.summonsPetBlindRef.current,
          [target.id]: blind,
        };
      }
      battle.spawnDamageNumber(0, target.x, target.y, "blind");
    }
  }

  function freezeEnemy(enemy: MageEnemy, durationMs: number) {
    rootEnemy(enemy, durationMs, true);
    if (enemy.id === "main") {
      const { freeze } = npcEnchantUntilRef.current;
      npcEnchantUntilRef.current.freeze = Math.max(
        freeze,
        Date.now() + durationMs,
      );
    }
    battle.spawnDamageNumber(0, enemy.x, enemy.y, "freeze");
  }

  /**
   * Propriedade do elemento num inimigo. Queimadura, medo e confusão só
   * existem no inimigo principal: o jogo não tem esses status em summons, e o
   * medo e a confusão viram cegueira neles.
   */
  function applyProperty(effect: ElementTargetEffect, enemy: MageEnemy) {
    const main = enemy.id === "main";
    const until = Date.now() + ("durationMs" in effect ? effect.durationMs : 0);
    switch (effect.kind) {
      case "burn":
        if (!main) return;
        npcEnchantUntilRef.current.burn = Math.max(
          npcEnchantUntilRef.current.burn,
          until,
        );
        battle.spawnDamageNumber(0, enemy.x, enemy.y, "burn");
        return;
      case "slow":
        timeRef.current = applyTime(timeRef.current, {
          id: `mageSlow:${enemy.id}`,
          kinds: [main ? "npc" : "summon"],
          exempt: main
            ? []
            : summons.filter((s) => s.id !== enemy.id).map((s) => s.id),
          speed: effect.speed,
          cooldown: effect.cooldown,
          durationMs: effect.durationMs,
        });
        return;
      case "paralyze":
        rootEnemy(enemy, effect.durationMs, true);
        return;
      case "push":
        moveEnemies([
          {
            id: enemy.id,
            x: enemy.x + (enemy.x >= player.x ? 1 : -1) * effect.distance,
          },
        ]);
        return;
      case "freeze":
        freezeEnemy(enemy, effect.durationMs);
        return;
      case "blind":
        blindEnemies([enemy], effect.durationMs, effect.missChance);
        return;
      case "root":
        rootEnemy(enemy, effect.durationMs, false);
        return;
      case "mind": {
        const index = Math.floor(Math.random() * DARKUS_MIND_EFFECTS.length);
        const kind = DARKUS_MIND_EFFECTS[index] ?? "blind";
        if (kind === "blind" || !main) {
          blindEnemies([enemy], effect.durationMs, 0.5);
          return;
        }
        npcMindRef.current = { until, kind };
      }
    }
  }

  /** Propriedades de todos os elementos da magia sobre quem ela acertou. */
  function applyElements(
    used: readonly MageElement[],
    level: SpellLevel,
    targets: readonly MageEnemy[],
  ) {
    const { statusBonus } = SPELL_LEVELS[level];
    for (const element of used) {
      const { target, swiftMs, healRatio } = ELEMENT_PROPERTIES[element];
      if (target) {
        for (const enemy of targets) {
          if (Math.random() < target.chance + statusBonus) {
            applyProperty(target, enemy);
          }
        }
      }
      if (swiftMs) startSwift(swiftMs);
      if (healRatio) healPlayer(healRatio);
    }
  }

  function startSwift(durationMs: number) {
    // Não encurta uma magia de velocidade mais longa que já esteja correndo.
    swiftLeftRef.current = Math.max(swiftLeftRef.current, durationMs);
    setPlayer((p) => (p.swift ? p : { ...p, swift: true }));
  }

  function healPlayer(ratio: number) {
    if (battle.playerHP >= battle.playerMaxHp) return;
    const amount = Math.max(1, Math.round(battle.playerMaxHp * ratio));
    battle.setPlayerHP((hp) => Math.min(battle.playerMaxHp, hp + amount));
    battle.spawnDamageNumber(amount, player.x, player.y - 40, "heal");
  }

  function damageEnemies(
    spell: MageSpell,
    used: readonly MageElement[],
    level: SpellLevel,
    targets: readonly MageEnemy[],
  ) {
    if (spell.damage <= 0 || targets.length === 0) return;
    const multiplier = used.reduce(
      (total, e) => total * (ELEMENT_PROPERTIES[e].damageMultiplier ?? 1),
      spell.damage,
    );
    const struck: MageEnemy[] = [];
    for (const enemy of targets) {
      // O golpe é de área e já pega quem está colado; repetir dobraria o dano.
      const covered = struck.some(
        (s) => Math.hypot(s.x - enemy.x, s.y - enemy.y) <= C.HIT_CLUSTER_PX,
      );
      if (covered) continue;
      struck.push(enemy);
      areaHit(spell.id, enemy.x, enemy.y, C.HIT_CLUSTER_PX, multiplier);
    }
    applyElements(used, level, targets);
  }

  function applyHits(hits: readonly SpellHit[]) {
    const first = hits[0];
    if (!first) return;
    const { spell, dir, elements: used, level } = first.effect;
    damageEnemies(
      spell,
      used,
      level,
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
      (mana &&
        !mana.consumeMana(getSpellCost(heal.spell, 1, elements.length)))
    ) {
      healRef.current = null;
      return;
    }
    healPlayer(C.HEAL_RATIO);
    poseCast();
  }

  const tick = useStableCallback(() => {
    if (battleEndedRef.current) {
      healRef.current = null;
      update([]);
      return;
    }
    if (isPausedRef.current) return;

    charges.tick(C.TICK_MS);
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

    const wallStanding = next.some(isBarrierEffect);
    if (wallRef.current && !wallStanding) {
      if (barrierRef.current === wallRef.current) barrierRef.current = null;
      wallRef.current = null;
    }
  });

  useEffect(() => {
    if (!isMage) return;
    const id = setGameInterval(tick, C.TICK_MS);
    return () => clearGameInterval(id);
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
    level: SpellLevel,
    delayMs = 0,
  ): MageEffect {
    return {
      id: nextIdRef.current++,
      spell,
      elements,
      level,
      x,
      y,
      dir: player.battleDirection === "left" ? -1 : 1,
      size,
      lifeMs,
      ageMs: -delayMs,
      hitIds: [],
    };
  }

  function raiseBarrier(x: number) {
    // Sem prazo de relógio: quem derruba é o fim do efeito, que para com o
    // menu aberto.
    const wall: BattleBarrier = {
      x,
      y: player.groundY,
      halfWidth: C.WALL_HALF_WIDTH_PX,
      until: Infinity,
    };
    wallRef.current = wall;
    barrierRef.current = wall;
  }

  /** Executa a magia; `null` = não havia alvo, então nada é cobrado. */
  function perform(
    spell: MageSpell,
    level: SpellLevel,
  ): readonly MageEffect[] | null {
    const { shape } = spell;
    const dir = player.battleDirection === "left" ? -1 : 1;
    const ground = player.groundY;
    const hand = ground - C.HAND_HEIGHT_PX;
    const targets = enemiesRef.current;
    const flash = () => [
      spawn(spell, player.x, hand, SELF_FLASH_SIZE, C.LINGER_MS, level),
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
            level,
            index * C.SHOT_GAP_MS,
          ),
        );
      case "wave":
        return [spawn(spell, player.x, ground, shape.size, Infinity, level)];
      case "eruption":
      case "melee": {
        const x = clampX(player.x + dir * shape.reach);
        const rocksMs =
          shape.kind === "eruption"
            ? Math.max(
                0,
                ...elements.map((e) => ELEMENT_PROPERTIES[e].leavesRocksMs ?? 0),
              )
            : 0;
        const effect = spawn(
          spell,
          x,
          ground,
          shape.radius * 2,
          C.WINDUP_MS + Math.max(C.LINGER_MS, rocksMs),
          level,
        );
        if (rocksMs === 0) return [effect];
        raiseBarrier(x);
        return [{ ...effect, leavesRocks: true }];
      }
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
            level,
          ),
        ];
      }
      case "prison": {
        const target = getNearestEnemy(player.x, targets, C.PRISON_RANGE_PX);
        if (!target) return null;
        rootEnemy(target, shape.durationMs, !!shape.stun);
        damageEnemies(spell, elements, level, [target]);
        return [
          spawn(spell, target.x, target.y, PRISON_SIZE, shape.durationMs, level),
        ];
      }
      case "freezeAll": {
        if (targets.length === 0) return null;
        for (const target of targets) freezeEnemy(target, shape.durationMs);
        damageEnemies(spell, elements, level, targets);
        return targets.map((target) =>
          spawn(spell, target.x, target.y, PRISON_SIZE, shape.durationMs, level),
        );
      }
      case "shove": {
        if (targets.length === 0) return null;
        damageEnemies(spell, elements, level, targets);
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
      case "blind":
        blindEnemies(targets, shape.durationMs, shape.missChance);
        return flash();
      case "haste":
        startSwift(shape.durationMs);
        return flash();
      case "armor": {
        const amount = Math.round(battle.playerMaxHp * shape.shieldRatio);
        battle.setPlayerShield((shield) => shield + amount);
        return flash();
      }
      case "wall": {
        const x = clampX(player.x + dir * C.WALL_OFFSET_PX);
        raiseBarrier(x);
        return [
          spawn(spell, x, ground, C.WALL_HALF_WIDTH_PX * 2, shape.durationMs, level),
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
            level,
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
    if (!isMage || !usableRef.current) return;
    const level = charges.level(spell.id);
    if (level === 0) return;
    const scaled = scaleSpell(spell, level);
    const cost = getSpellCost(spell, level, elements.length);
    const mana = battleManaRef.current;
    if (mana && mana.playerMana < cost) return;
    const spawned = perform(scaled, level);
    if (!spawned) return;
    mana?.consumeMana(cost);
    // A muralha nova substitui a antiga: só existe uma barreira por vez.
    const kept = spawned.some(isBarrierEffect)
      ? effectsRef.current.filter((e) => !isBarrierEffect(e))
      : effectsRef.current;
    update([...kept, ...spawned]);
    charges.spend(spell.id);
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
        const charge = charges.read(spell.id);
        const cost = getSpellCost(
          spell,
          charge.level || 1,
          elements.length,
        );
        const reason = getBlock(spell);
        // Segurar a cura mantém a pose que normalmente trava as magias.
        const free = usable || spell.shape.kind === "channelHeal";
        return {
          spell,
          charge,
          cost,
          reason,
          usable: free && !reason && charge.level > 0 && mana >= cost,
        };
      })
    : [];

  const visual = useMemo(
    () => ({ effects, soulMarked: soul.marked }),
    [effects, soul.marked],
  );

  return { buttons, cast, startHeal, stopHeal, visual };
}
