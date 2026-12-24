import { useEffect, useMemo, useRef, useState } from "react";

import { useSkillGuard } from "@/hooks/battle/player/characters/skillGuard/useSkillGuard";
import { useLatestRef } from "@/hooks/useLatestRef";
import { useStableCallback } from "@/hooks/useStableCallback";
import {
  createGutsSlash,
  getBehindEnemyX,
  getFacing,
  getLungeX,
  getNearestGutsTarget,
  getSlashTargets,
  isGutsState,
  stepSlash,
  type GutsEnemy,
  type GutsSlash,
} from "@/gameRules/battle/characters/samurion/gutsSkills";
import { applyCooldownReduction } from "@/gameRules/battle/cooldownReduction";
import { getGroundAtX } from "@/gameRules/battle/obstacles";
import { ALL_PREDICATES } from "@/gameRules/battle/playerStates";
import {
  isPlayerFrozen,
  isPlayerParalyzed,
} from "@/gameRules/battle/status/statusEffects";
import { clampX } from "@/gameRules/movement/clampX";
import {
  GRAN_REY_CERO_AOE_RADIUS,
  GRAN_REY_CERO_PUSH_PX,
} from "@/data/characters/marshadow/granReyCero";
import {
  GUTS_POSE_MS,
  GUTS_SKILLS,
  GUTS_SKILL_IDS,
  GutsConstants as C,
  type GutsSkillId,
} from "@/data/characters/samurion/guts";
import { useGutsDomain } from "./useGutsDomain";
import type { GutsSkillsApi, GutsSkillsProps } from "./types";
import { clearGameInterval, setGameInterval } from "@/utils/gameTicker";

type Pose = { state: PlayerGutsState; leftMs: number };
type Cooldowns = Partial<Record<GutsSkillId, number>>;

const FIRST_POSE: Record<GutsSkillId, PlayerGutsState> = {
  airSlash: "gutsSlashOne",
  gutsDash: "gutsPreDash",
  gutsThrust: "gutsPreThrust",
};

/**
 * Habilidades do Samuel com a espada do Guts: airSlash, dash, estocada e a
 * Expansão de Domínio.
 *
 * Um único tick conduz poses, cortes, recargas e domínio em tempo de batalha:
 * com o menu aberto tudo para junto. O golpe sai na troca de pose
 * (`advancePose`), então apanhar antes dela cancela o golpe, e a recarga já
 * começou no botão.
 */
export function useGutsSkills({
  enabled,
  player,
  setPlayer,
  npc,
  npcHP,
  summons,
  setSummons,
  obstacles,
  battleManaRef,
  cooldownReduction,
  freezeActionsUntilRef,
  isPausedRef,
  disabledRef,
  battleEndedRef,
  areaHit,
  charges,
  chargesMax,
  setDelicia,
  playSound,
  onUsed,
  ...domainProps
}: GutsSkillsProps): GutsSkillsApi {
  const isSamurion = player.character === "samurion";

  const [slashes, setSlashes] = useState<readonly GutsSlash[]>([]);
  const [cooldowns, setCooldowns] = useState<Cooldowns>({});
  const slashesRef = useRef<readonly GutsSlash[]>([]);
  const cooldownsRef = useRef<Cooldowns>({});
  const poseRef = useRef<Pose | null>(null);
  const dashTargetRef = useRef<string | null>(null);
  const nextIdRef = useRef(1);

  const domain = useGutsDomain({ ...domainProps, playSound });

  const { usable, usableRef } = useSkillGuard({
    player,
    character: "samurion",
    freezeActionsUntilRef,
    disabledRef,
    isPausedRef,
    battleEndedRef,
    extraCanUse: () => enabled,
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

  function setPose(state: PlayerGutsState, changes?: Partial<Player>) {
    poseRef.current = { state, leftMs: GUTS_POSE_MS[state] };
    setPlayer((p) => (p.mode === "battle" ? { ...p, ...changes, state } : p));
  }

  function releasePose() {
    poseRef.current = null;
    setPlayer((p) => (isGutsState(p.state) ? { ...p, state: "idle" } : p));
  }

  function getDir(): 1 | -1 {
    return player.battleDirection === "left" ? -1 : 1;
  }

  function findDashTarget(): GutsEnemy | undefined {
    return enemiesRef.current.find((e) => e.id === dashTargetRef.current);
  }

  /** Some e reaparece nas costas do alvo, já golpeando e virado para ele. */
  function strikeFromBehind() {
    const target = findDashTarget();
    if (!target) {
      releasePose();
      return;
    }
    const x = getBehindEnemyX(getDir(), target.x);
    const ground = getGroundAtX(player.y, x, obstacles ?? []);
    setPose("gutsDash", {
      x,
      y: ground,
      groundY: ground,
      battleDirection: getFacing(x, target.x) === 1 ? "right" : "left",
    });
    playSound("knifeAttack");
    areaHit(
      "gutsDash",
      target.x,
      target.y,
      C.DASH_HIT_RADIUS_PX,
      GUTS_SKILLS.gutsDash.damage,
      { critMultiplier: C.DASH_CRIT_MULTIPLIER, keepPose: true },
    );
  }

  /** A pose terminou: solta o golpe dela e entra na próxima. */
  function advancePose(state: PlayerGutsState) {
    switch (state) {
      case "gutsSlashOne":
        setPose("gutsSlashTwo");
        return;
      case "gutsSlashTwo":
        updateSlashes([
          ...slashesRef.current,
          createGutsSlash(nextIdRef.current++, player.x, player.y, getDir()),
        ]);
        playSound("whooshWind");
        releasePose();
        return;
      case "gutsPreDash":
        setPose("gutsVanish");
        return;
      case "gutsVanish":
        strikeFromBehind();
        return;
      case "gutsPreThrust":
        setPose("gutsThrust");
        playSound("knifeAttack");
        areaHit(
          "gutsThrust",
          player.x + getDir() * C.THRUST_CENTER_PX,
          player.y,
          C.THRUST_RADIUS_PX,
          GUTS_SKILLS.gutsThrust.damage,
          { keepPose: true },
        );
        return;
      case "gutsDash":
      case "gutsThrust":
      case "gutsOpeningDomain":
        releasePose();
    }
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
    if (pose.state === "gutsVanish") {
      const target = findDashTarget();
      const dir = getDir();
      if (target) {
        setPlayer((p) => ({ ...p, x: getLungeX(p.x, dir, target.x) }));
      }
    }
    pose.leftMs -= C.TICK_MS;
    if (pose.leftMs <= 0) advancePose(pose.state);
  }

  // ── Cortes em cena ────────────────────────────────────────────────────────

  function updateSlashes(next: readonly GutsSlash[]) {
    if (next.length === 0 && slashesRef.current.length === 0) return;
    slashesRef.current = next;
    setSlashes(next);
  }

  function push(targets: readonly GutsEnemy[], distance: number) {
    const ids = new Set(targets.map((t) => t.id));
    const main = targets.find((t) => t.id === "main");
    if (main) npc.updateNpc({ x: clampX(main.x + distance) });
    setSummons((prev) =>
      prev.map((s) =>
        ids.has(s.id) ? { ...s, x: clampX(s.x + distance) } : s,
      ),
    );
  }

  function tickSlashes() {
    const next: GutsSlash[] = [];
    for (const current of slashesRef.current) {
      const touching = getSlashTargets(current, enemiesRef.current).length > 0;
      const { slash, strikes } = stepSlash(current, touching);
      if (!slash) continue;
      next.push(slash);
      if (!strikes) continue;
      const targets = getSlashTargets(slash, enemiesRef.current);
      // O uso já rendeu a carga da Expansão; ferir em instâncias não rende de novo.
      areaHit(
        "airSlash",
        slash.x,
        slash.y,
        GRAN_REY_CERO_AOE_RADIUS,
        GUTS_SKILLS.airSlash.damage,
        { grantCharge: false, keepPose: true },
      );
      push(targets, slash.dir * GRAN_REY_CERO_PUSH_PX);
    }
    updateSlashes(next);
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
      updateSlashes([]);
      domain.close();
      if (poseRef.current) releasePose();
      return;
    }
    if (isPausedRef.current) return;
    tickCooldowns();
    tickPose();
    tickSlashes();
    domain.tick(enemiesRef.current);
  });

  useEffect(() => {
    if (!isSamurion) return;
    const id = setGameInterval(tick, C.TICK_MS);
    return () => clearGameInterval(id);
  }, [isSamurion, tick]);

  // ── Botões ────────────────────────────────────────────────────────────────

  function canUse(id: GutsSkillId): boolean {
    return (
      (cooldownsRef.current[id] ?? 0) <= 0 &&
      (battleManaRef.current?.playerMana ?? Infinity) >= GUTS_SKILLS[id].cost &&
      (id !== "gutsDash" || enemies.length > 0)
    );
  }

  const press = useStableCallback((id: GutsSkillId) => {
    if (!usableRef.current || poseRef.current || !canUse(id)) return;

    let facing: Partial<Player> | undefined;
    if (id === "gutsDash") {
      const target = getNearestGutsTarget(player.x, enemiesRef.current);
      if (!target) return;
      dashTargetRef.current = target.id;
      facing = {
        battleDirection: getFacing(player.x, target.x) === 1 ? "right" : "left",
      };
    }

    const { cost, cooldownMs } = GUTS_SKILLS[id];
    battleManaRef.current?.consumeMana(cost);
    cooldownsRef.current = {
      ...cooldownsRef.current,
      [id]: applyCooldownReduction(cooldownMs, cooldownReduction),
    };
    setCooldowns(cooldownsRef.current);
    setPose(FIRST_POSE[id], facing);
    onUsed();
  });

  const domainUsable = usable && charges >= chargesMax && !domain.active;

  const pressDomain = useStableCallback(() => {
    if (!usableRef.current || poseRef.current || !domain.isClosed()) return;
    if (charges < chargesMax) return;
    setDelicia(0);
    setPose("gutsOpeningDomain");
    domain.open();
  });

  const buttons = (enabled ? GUTS_SKILL_IDS : []).map((id) => ({
    id,
    remaining: (cooldowns[id] ?? 0) / 1000,
    usable: usable && canUse(id),
    press: () => press(id),
  }));

  return {
    buttons,
    slashes,
    domain: {
      active: domain.active,
      shattering: domain.shattering,
      usable: domainUsable,
      press: pressDomain,
    },
  };
}
