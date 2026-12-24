import { useEffect, useMemo, useRef, useState } from "react";

import { useSkillGuard } from "@/hooks/battle/player/characters/skillGuard/useSkillGuard";
import type { GutsSkillsProps } from "@/hooks/battle/player/characters/samurion/guts/types";
import { useEagerState } from "@/hooks/useEagerState";
import { useLatestRef } from "@/hooks/useLatestRef";
import { useStableCallback } from "@/hooks/useStableCallback";
import {
  getFacing,
  getNearestGutsTarget,
  type GutsEnemy,
} from "@/gameRules/battle/characters/samurion/gutsSkills";
import {
  getAvalancheHits,
  getLiftHeight,
  isSamuelWeaponSkillState,
  stepLance,
  type Avalanche,
  type AvalancheRock,
  type GladiusLance,
  type Lift,
  type SamuelWeaponVisual,
} from "@/gameRules/battle/characters/samurion/weaponSkills";
import { applyCooldownReduction } from "@/gameRules/battle/cooldownReduction";
import { ALL_PREDICATES } from "@/gameRules/battle/playerStates";
import {
  isPlayerFrozen,
  isPlayerParalyzed,
} from "@/gameRules/battle/status/statusEffects";
import { applyTime, NPC_TIME_ID } from "@/gameRules/battle/time";
import type { SamuelWeapon } from "@/data/characters/samurion/grimoire";
import {
  SAMUEL_WEAPON_POSE_MS,
  SAMUEL_WEAPON_SKILLS,
  SAMUEL_WEAPON_SKILL_IDS,
  SamuelWeaponSkillConstants as C,
  type SamuelWeaponSkillId,
} from "@/data/characters/samurion/weaponSkills";
import { ProjectileConstants } from "@/data/projectile";
import { clearGameInterval, setGameInterval } from "@/utils/gameTicker";

type Props = Pick<
  GutsSkillsProps,
  | "player"
  | "setPlayer"
  | "npc"
  | "npcHP"
  | "summons"
  | "setSummons"
  | "battleManaRef"
  | "cooldownReduction"
  | "freezeActionsUntilRef"
  | "isPausedRef"
  | "disabledRef"
  | "battleEndedRef"
  | "areaHit"
  | "summonsBleedUntilRef"
  | "applyNpcBleed"
  | "playSound"
  | "onUsed"
> & {
  /** Arma na mão; `null` durante a invocação do grimório. */
  weapon: SamuelWeapon | null;
  timeRef: React.RefObject<TimeEffect[]>;
  npcStaggerRef: React.RefObject<number>;
};

type Pose = { id: SamuelWeaponSkillId; step: 0 | 1; leftMs: number };
type Cooldowns = Partial<Record<SamuelWeaponSkillId, number>>;

const NO_VISUAL: SamuelWeaponVisual = { lances: [], rocks: [] };

/**
 * Habilidades do Samuel com o machado do Escanor (Corte profundo) e com o
 * martelo da Diane (Punhal Gladius e Avalanche).
 *
 * Um único tick conduz poses, lanças, avalanche e recargas em tempo de batalha,
 * como o `useGutsSkills`. O golpe sai na troca de pose, então apanhar antes
 * dela cancela o golpe, e a recarga já começou no botão.
 */
export function useSamuelWeaponSkills({
  weapon,
  player,
  setPlayer,
  npc,
  npcHP,
  summons,
  setSummons,
  battleManaRef,
  cooldownReduction,
  freezeActionsUntilRef,
  isPausedRef,
  disabledRef,
  battleEndedRef,
  areaHit,
  summonsBleedUntilRef,
  applyNpcBleed,
  timeRef,
  npcStaggerRef,
  playSound,
  onUsed,
}: Props) {
  const isSamurion = player.character === "samurion";

  const [visual, setVisual, visualRef] =
    useEagerState<SamuelWeaponVisual>(NO_VISUAL);
  const [cooldowns, setCooldowns] = useState<Cooldowns>({});
  const cooldownsRef = useRef<Cooldowns>({});
  const poseRef = useRef<Pose | null>(null);
  const avalancheRef = useRef<Avalanche | null>(null);
  const liftsRef = useRef<readonly Lift[]>([]);
  const nextIdRef = useRef(1);

  const { usable, usableRef } = useSkillGuard({
    player,
    character: "samurion",
    freezeActionsUntilRef,
    disabledRef,
    isPausedRef,
    battleEndedRef,
    extraCanUse: () => weapon !== null,
  });

  const enemies = useMemo<readonly GutsEnemy[]>(
    () => [
      ...(npcHP > 0 ? [{ id: "main", x: npc.x, y: npc.y }] : []),
      ...summons
        .filter((s) => s.hp > 0 && !s.isDying)
        .map((s) => ({ id: s.id, x: s.x, y: s.y })),
    ],
    [npcHP, npc.x, npc.y, summons],
  );
  const enemiesRef = useLatestRef(enemies);

  // ── Poses ─────────────────────────────────────────────────────────────────

  function setPose(id: SamuelWeaponSkillId, step: 0 | 1, facing?: 1 | -1) {
    const state = SAMUEL_WEAPON_SKILLS[id].poses[step];
    poseRef.current = { id, step, leftMs: SAMUEL_WEAPON_POSE_MS[state] };
    setPlayer((p) =>
      p.mode === "battle"
        ? {
            ...p,
            state,
            battleDirection: facing
              ? facing === 1
                ? "right"
                : "left"
              : p.battleDirection,
          }
        : p,
    );
  }

  function releasePose() {
    poseRef.current = null;
    setPlayer((p) =>
      isSamuelWeaponSkillState(p.state) ? { ...p, state: "idle" } : p,
    );
  }

  function strike(id: SamuelWeaponSkillId) {
    const dir = player.battleDirection === "left" ? -1 : 1;
    if (id === "escanorDeepCut") {
      playSound("knifeAttack");
      areaHit(
        id,
        player.x + dir * C.CUT_CENTER_PX,
        player.y,
        C.CUT_RADIUS_PX,
        SAMUEL_WEAPON_SKILLS[id].damage,
        { keepPose: true },
      );
      return;
    }

    playSound("explosion");
    if (id === "avalanche") {
      avalancheRef.current = {
        originX: player.x,
        y: player.groundY ?? player.y,
        reach: 0,
        hitIds: [],
      };
      return;
    }
    const target = getNearestGutsTarget(player.x, enemiesRef.current);
    if (!target) return;
    const lance: GladiusLance = {
      id: nextIdRef.current++,
      targetId: target.id,
      x: player.x + dir * C.CUT_CENTER_PX,
      y: player.y,
      dir: getFacing(player.x, target.x),
      ageMs: 0,
      stuckLeftMs: null,
    };
    setVisual((v) => ({ ...v, lances: [...v.lances, lance] }));
  }

  function tickPose() {
    const pose = poseRef.current;
    if (!pose) return;
    const interrupted =
      disabledRef.current ||
      ALL_PREDICATES.isHitReaction(player.state) ||
      isPlayerFrozen(player) ||
      isPlayerParalyzed(player);
    if (interrupted) {
      releasePose();
      return;
    }
    pose.leftMs -= C.TICK_MS;
    if (pose.leftMs > 0) return;
    if (pose.step === 1) {
      releasePose();
      return;
    }
    setPose(pose.id, 1);
    strike(pose.id);
  }

  // ── Punhal Gladius ────────────────────────────────────────────────────────

  function pierce(target: GutsEnemy) {
    playSound("knifeAttack");
    // Efeitos antes do dano: o golpe pode matar e encerrar a luta.
    if (target.id === "main") applyNpcBleed(C.LANCE_STUCK_MS);
    else {
      summonsBleedUntilRef.current = {
        ...summonsBleedUntilRef.current,
        [target.id]: Date.now() + C.LANCE_STUCK_MS,
      };
    }
    const everyoneElse = [
      NPC_TIME_ID,
      ...summons.map((summon) => summon.id),
    ].filter((id) => id !== (target.id === "main" ? NPC_TIME_ID : target.id));
    timeRef.current = applyTime(timeRef.current, {
      id: `${C.SLOW_TIME_ID}:${target.id}`,
      kinds: ["npc", "summon"],
      exempt: everyoneElse,
      speed: C.SLOW_SPEED,
      cooldown: C.SLOW_COOLDOWN,
      durationMs: C.LANCE_STUCK_MS,
    });
    areaHit(
      "gladiusDagger",
      target.x,
      target.y,
      C.AVALANCHE_HIT_RADIUS_PX,
      SAMUEL_WEAPON_SKILLS.gladiusDagger.damage,
      { keepPose: true },
    );
  }

  function tickLances() {
    const lances: GladiusLance[] = [];
    for (const current of visualRef.current.lances) {
      const target = enemiesRef.current.find((e) => e.id === current.targetId);
      const { lance, hit } = stepLance(current, target);
      if (lance) lances.push(lance);
      if (hit && target) pierce(target);
    }
    return lances;
  }

  // ── Avalanche ─────────────────────────────────────────────────────────────

  function tickAvalanche(): AvalancheRock[] {
    const rocks = visualRef.current.rocks
      .map((rock) => ({ ...rock, ageMs: rock.ageMs + C.TICK_MS }))
      .filter((rock) => rock.ageMs < C.AVALANCHE_ROCK_MS);
    const avalanche = avalancheRef.current;
    if (!avalanche) return rocks;

    const reach = avalanche.reach + C.AVALANCHE_SPEED_PX;
    const isNewRow =
      Math.floor(reach / C.AVALANCHE_ROCK_GAP_PX) >
      Math.floor(avalanche.reach / C.AVALANCHE_ROCK_GAP_PX);
    if (isNewRow) {
      for (const dir of [-1, 1]) {
        const x = avalanche.originX + dir * reach;
        if (x < 0 || x > ProjectileConstants.MAP_WIDTH) continue;
        rocks.push({ id: nextIdRef.current++, x, y: avalanche.y, ageMs: 0 });
      }
    }

    const moved = { ...avalanche, reach };
    const hits = getAvalancheHits(moved, enemiesRef.current);
    avalancheRef.current =
      reach > ProjectileConstants.MAP_WIDTH
        ? null
        : { ...moved, hitIds: [...moved.hitIds, ...hits.map((e) => e.id)] };

    for (const enemy of hits) {
      liftsRef.current = [
        ...liftsRef.current.filter((lift) => lift.id !== enemy.id),
        { id: enemy.id, baseY: enemy.y, ageMs: 0 },
      ];
      areaHit(
        "avalanche",
        enemy.x,
        enemy.y,
        C.AVALANCHE_HIT_RADIUS_PX,
        SAMUEL_WEAPON_SKILLS.avalanche.damage,
        { keepPose: true },
      );
    }
    return rocks;
  }

  /** Quem está no ar não age: o NPC perde o controle até tocar o chão. */
  function tickLifts() {
    if (liftsRef.current.length === 0) return;
    const heights = new Map<string, number>();
    liftsRef.current = liftsRef.current.flatMap((lift) => {
      const ageMs = lift.ageMs + C.TICK_MS;
      heights.set(lift.id, lift.baseY - getLiftHeight(ageMs));
      return ageMs < C.LIFT_MS ? [{ ...lift, ageMs }] : [];
    });

    const mainY = heights.get("main");
    if (mainY !== undefined) {
      npcStaggerRef.current = Math.max(
        npcStaggerRef.current,
        Date.now() + C.TICK_MS * 3,
      );
      npc.updateNpc({ y: mainY });
    }
    setSummons((prev) =>
      prev.some((s) => heights.has(s.id))
        ? prev.map((s) => ({ ...s, y: heights.get(s.id) ?? s.y }))
        : prev,
    );
  }

  /** Fim de luta no meio do arremesso: devolve todo mundo ao chão. */
  function dropEveryone() {
    liftsRef.current = liftsRef.current.map((lift) => ({
      ...lift,
      ageMs: C.LIFT_MS,
    }));
    tickLifts();
  }

  // ── Tick ──────────────────────────────────────────────────────────────────

  function tickCooldowns() {
    const running = Object.entries(cooldownsRef.current);
    if (running.length === 0) return;
    cooldownsRef.current = Object.fromEntries(
      running
        .map(([id, ms]) => [id, ms - C.TICK_MS] as const)
        .filter(([, ms]) => ms > 0),
    );
    setCooldowns(cooldownsRef.current);
  }

  const tick = useStableCallback(() => {
    if (battleEndedRef.current) {
      avalancheRef.current = null;
      dropEveryone();
      setVisual(NO_VISUAL);
      if (poseRef.current) releasePose();
      return;
    }
    if (isPausedRef.current) return;
    tickCooldowns();
    tickPose();
    tickLifts();
    const { lances, rocks } = visualRef.current;
    if (lances.length + rocks.length > 0 || avalancheRef.current) {
      setVisual({ lances: tickLances(), rocks: tickAvalanche() });
    }
  });

  useEffect(() => {
    if (!isSamurion) return;
    const id = setGameInterval(tick, C.TICK_MS);
    return () => clearGameInterval(id);
  }, [isSamurion, tick]);

  // ── Botões ────────────────────────────────────────────────────────────────

  function canUse(id: SamuelWeaponSkillId): boolean {
    return (
      SAMUEL_WEAPON_SKILLS[id].weapon === weapon &&
      (cooldownsRef.current[id] ?? 0) <= 0 &&
      (battleManaRef.current?.playerMana ?? Infinity) >=
        SAMUEL_WEAPON_SKILLS[id].cost &&
      (id === "escanorDeepCut" || enemies.length > 0)
    );
  }

  const press = useStableCallback((id: SamuelWeaponSkillId) => {
    if (!usableRef.current || poseRef.current || !canUse(id)) return;
    const { cost, cooldownMs } = SAMUEL_WEAPON_SKILLS[id];
    battleManaRef.current?.consumeMana(cost);
    cooldownsRef.current = {
      ...cooldownsRef.current,
      [id]: applyCooldownReduction(cooldownMs, cooldownReduction),
    };
    setCooldowns(cooldownsRef.current);
    const target = getNearestGutsTarget(player.x, enemiesRef.current);
    setPose(id, 0, target ? getFacing(player.x, target.x) : undefined);
    onUsed();
  });

  const buttons = SAMUEL_WEAPON_SKILL_IDS.filter(
    (id) => SAMUEL_WEAPON_SKILLS[id].weapon === weapon,
  ).map((id) => ({
    id,
    remaining: (cooldowns[id] ?? 0) / 1000,
    usable: usable && canUse(id),
    press: () => press(id),
  }));

  return { buttons, visual };
}

export type SamuelWeaponSkillsApi = ReturnType<typeof useSamuelWeaponSkills>;
