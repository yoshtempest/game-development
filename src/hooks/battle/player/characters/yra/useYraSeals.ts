import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import { useSkillGuard } from "@/hooks/battle/player/characters/skillGuard/useSkillGuard";
import { useLatestRef } from "@/hooks/useLatestRef";
import { useStableCallback } from "@/hooks/useStableCallback";
import {
  findBladeHit,
  getBeamLength,
  getBeamTargets,
  getLaunchHeight,
  getNearestYraTarget,
  isBeamPulse,
  moveBlade,
  stepClone,
  type YraBlade,
  type YraEffect,
  type YraEnemy,
} from "@/gameRules/battle/characters/yra/sealEffects";
import {
  isYraSealState,
  isYraWaitingState,
} from "@/gameRules/battle/characters/yra/sealPoses";
import { applyCooldownReduction } from "@/gameRules/battle/cooldownReduction";
import { ALL_PREDICATES } from "@/gameRules/battle/playerStates";
import {
  isPlayerFrozen,
  isPlayerParalyzed,
} from "@/gameRules/battle/status/statusEffects";
import { clampX } from "@/gameRules/movement/clampX";
import type { BasicHitOptions } from "@/utils/types/battle/basicHitOptions";
import {
  YRA_SEAL_MENUS,
  YRA_SPELLS,
  YraConstants as C,
  type YraSealMenu,
  type YraSealOption,
  type YraSpellId,
} from "@/data/characters/yra/seals";
import { useYraPortals } from "./useYraPortals";
import type {
  YraCooldowns,
  YraSealButtonState,
  YraSealsApi,
  YraSealsProps,
} from "./types";
import { clearGameInterval, setGameInterval } from "@/utils/gameTicker";

/** Pose em curso. Com `option`, ela canaliza e o selo sai quando terminar. */
type Pose = { leftMs: number; option: YraSealOption | null };

/**
 * Golpe do clone: quem bate é ele, então não mexe na pose nem na recarga do
 * ataque da Yra, e não enche a barra sozinho.
 */
const CLONE_HIT: BasicHitOptions = {
  grantCharge: false,
  keepPose: true,
  keepCooldown: true,
};

const NO_TARGET_REASON = "Nenhum inimigo ao alcance.";

/** Magias que precisam de um inimigo ao alcance para sair. */
function needsTarget(spell: YraSpellId | null): boolean {
  return spell === "yraCage" || spell === "yraVortex";
}

/**
 * Selos da Yra: Preparar abre as opções, cada opção canaliza, faz a própria
 * pose e lança a magia dela; Misturar abre um segundo par de opções.
 *
 * Um único tick conduz poses, magias, recargas e portais em tempo de batalha:
 * com o menu aberto tudo para junto. A mana só é cobrada quando a magia sai,
 * então apanhar durante a canalização cancela sem custo.
 */
export function useYraSeals({
  npcHP,
  battleManaRef,
  cooldownReduction,
  isPausedRef,
  disabledRef,
  battleEndedRef,
  npcRootedUntilRef,
  rootedSummonsUntilRef,
  npcStaggerRef,
  areaHit,
  onBasicHit,
  onUsed,
  ...world
}: YraSealsProps): YraSealsApi {
  const { player, setPlayer, npc, summons, setSummons, playSound } = world;
  const isYra = player.character === "yra";

  const [menu, setMenu] = useState<YraSealMenu | null>(null);
  const [effects, setEffects] = useState<readonly YraEffect[]>([]);
  const [cooldowns, setCooldowns] = useState<YraCooldowns>({});
  const effectsRef = useRef<readonly YraEffect[]>([]);
  const cooldownsRef = useRef<YraCooldowns>({});
  const poseRef = useRef<Pose | null>(null);
  const nextIdRef = useRef(1);

  const portals = useYraPortals(world);

  // Esperando o próximo selo ela está livre para agir, embora a pose a segure.
  const { usable, usableRef } = useSkillGuard({
    player: isYraWaitingState(player.state)
      ? { ...player, state: "idle" }
      : player,
    character: "yra",
    freezeActionsUntilRef: world.freezeActionsUntilRef,
    disabledRef,
    isPausedRef,
    battleEndedRef,
  });

  const enemies = useMemo<readonly YraEnemy[]>(
    () => [
      ...(npcHP > 0 ? [{ id: "main", x: npc.x, y: npc.y }] : []),
      ...summons
        .filter((s) => s.hp > 0 && !s.isDying)
        .map((s) => ({ id: s.id, x: s.x, y: s.y })),
    ],
    [npcHP, npc.x, npc.y, summons],
  );
  const enemiesRef = useLatestRef(enemies);

  const update = useCallback((next: readonly YraEffect[]) => {
    if (next.length === 0 && effectsRef.current.length === 0) return;
    effectsRef.current = next;
    setEffects(next);
  }, []);

  function setPose(
    state: PlayerYraSealState,
    leftMs: number,
    option: YraSealOption | null = null,
  ) {
    poseRef.current = { leftMs, option };
    setPlayer((p) => (p.mode === "battle" ? { ...p, state } : p));
  }

  function releasePose() {
    poseRef.current = null;
    setPlayer((p) => (isYraSealState(p.state) ? { ...p, state: "idle" } : p));
  }

  // ── Inimigos ──────────────────────────────────────────────────────────────

  function moveEnemy(id: string, position: { x?: number; y?: number }) {
    if (id === "main") {
      npc.updateNpc(position);
      return;
    }
    setSummons((prev) =>
      prev.map((s) => (s.id === id ? { ...s, ...position } : s)),
    );
  }

  /** Segura o inimigo por mais um tick, fora do alcance dos portais. */
  function holdEnemy(id: string) {
    const until = Date.now() + C.HOLD_GRACE_MS;
    portals.holdOut(id === "main" ? "npc" : `summon:${id}`);
    if (id === "main") {
      npcRootedUntilRef.current = Math.max(npcRootedUntilRef.current, until);
      npcStaggerRef.current = Math.max(npcStaggerRef.current, until);
      return;
    }
    rootedSummonsUntilRef.current = {
      ...rootedSummonsUntilRef.current,
      [id]: Math.max(rootedSummonsUntilRef.current[id] ?? 0, until),
    };
  }

  function hit(
    spell: YraSpellId,
    targets: readonly YraEnemy[],
    options?: BasicHitOptions,
  ) {
    const struck: YraEnemy[] = [];
    for (const enemy of targets) {
      // O golpe é de área e já pega quem está colado; repetir dobraria o dano.
      const covered = struck.some(
        (s) => Math.hypot(s.x - enemy.x, s.y - enemy.y) <= C.HIT_CLUSTER_PX,
      );
      if (covered) continue;
      struck.push(enemy);
      areaHit(
        spell,
        enemy.x,
        enemy.y,
        C.HIT_CLUSTER_PX,
        YRA_SPELLS[spell].damage,
        options,
      );
    }
    if (struck.length > 0) playSound("impact");
  }

  // ── Magias em cena ────────────────────────────────────────────────────────

  /** Lâmina reta saindo da altura das mãos de quem tem os pés em `(x, y)`. */
  function createBlade(
    feet: { x: number; y: number },
    dir: 1 | -1,
    source: Pick<YraBlade, "basic" | "fromClone">,
  ): YraBlade {
    const id = nextIdRef.current++;
    const x = feet.x + dir * C.BLADE_SPAWN_OFFSET_PX;
    const y = feet.y - C.HAND_HEIGHT_PX;
    portals.holdOutPoint(`yra-blade-${id}`, x, y);
    return { kind: "blade", id, x, y, dir, angle: 0, ...source };
  }

  /** Avança a magia um tick; `spawn` põe em cena o que ela criar. */
  function stepEffect(
    effect: YraEffect,
    spawn: (created: YraEffect) => void,
  ): YraEffect | null {
    switch (effect.kind) {
      case "blade": {
        const moved = moveBlade(effect);
        if (!moved) return null;
        const exit = portals.warpPoint(`yra-blade-${moved.id}`, moved.x, moved.y);
        const blade = exit ? { ...moved, ...exit } : moved;
        const enemy = findBladeHit(blade, enemiesRef.current);
        if (!enemy) return blade;
        if (blade.basic) onBasicHit(enemy);
        else if (blade.fromClone) hit("yraClone", [enemy], CLONE_HIT);
        else hit("yraBlades", [enemy]);
        return null;
      }
      case "beam": {
        const beam = { ...effect, ageMs: effect.ageMs + C.TICK_MS };
        if (beam.ageMs >= C.BEAM_MS) return null;
        if (!isBeamPulse(beam.ageMs)) return beam;
        const targets = getBeamTargets(beam, enemiesRef.current);
        hit("yraHydroPump", targets);
        for (const { id, x } of targets) {
          moveEnemy(id, { x: clampX(x + beam.dir * C.BEAM_PUSH_PX) });
        }
        return beam;
      }
      case "cage": {
        const ageMs = effect.ageMs + C.TICK_MS;
        const enemy = enemiesRef.current.find((e) => e.id === effect.targetId);
        if (!enemy || ageMs >= C.CAGE_MS) return null;
        holdEnemy(enemy.id);
        return { ...effect, ageMs, x: enemy.x, y: enemy.y };
      }
      case "vortex": {
        const ageMs = effect.ageMs + C.TICK_MS;
        const enemy = enemiesRef.current.find((e) => e.id === effect.targetId);
        if (!enemy || ageMs >= C.VORTEX_LAUNCH_MS + C.VORTEX_LINGER_MS) {
          return null;
        }
        holdEnemy(enemy.id);
        moveEnemy(enemy.id, { y: effect.baseY - getLaunchHeight(ageMs) });
        return { ...effect, ageMs, x: enemy.x };
      }
      case "clone": {
        const stepped = stepClone(effect, enemiesRef.current);
        if (!stepped) return null;
        const { clone, throws } = stepped;
        if (throws) spawn(createBlade(clone, clone.dir, { fromClone: true }));
        return clone;
      }
    }
  }

  /** Quem ainda está no ar volta ao chão antes de a cena ser desmontada. */
  function clearScene() {
    for (const effect of effectsRef.current) {
      if (effect.kind === "vortex") {
        moveEnemy(effect.targetId, { y: effect.baseY });
      }
    }
    update([]);
    portals.reset();
    if (poseRef.current) releasePose();
    setMenu(null);
  }

  /** Lança a magia; `null` = não havia alvo, então nada é cobrado. */
  function perform(spell: YraSpellId): readonly YraEffect[] | null {
    const dir = player.battleDirection === "left" ? -1 : 1;
    const x = player.x + dir * C.BLADE_SPAWN_OFFSET_PX;
    const y = player.groundY - C.HAND_HEIGHT_PX;
    const id = () => nextIdRef.current++;

    switch (spell) {
      case "yraBlades":
        return C.BLADE_ANGLES.map((angle) => {
          const blade: YraEffect = { kind: "blade", id: id(), x, y, dir, angle };
          portals.holdOutPoint(`yra-blade-${blade.id}`, x, y);
          return blade;
        });
      case "yraHydroPump":
        return [
          {
            kind: "beam",
            id: id(),
            x: player.x,
            y: player.groundY - C.BEAM_HAND_HEIGHT_PX,
            dir,
            length: getBeamLength(player.x, dir),
            ageMs: 0,
          },
        ];
      case "yraPortal":
        portals.open();
        return [];
      case "yraClone": {
        // Surge atrás dela, para não tapar a luta; encostada na borda, à frente.
        const behind = player.x - dir * C.CLONE_OFFSET_PX;
        const fits = clampX(behind) === behind;
        return [
          {
            kind: "clone",
            id: id(),
            x: fits ? behind : player.x + dir * C.CLONE_OFFSET_PX,
            y: player.groundY,
            dir,
            pose: "idle",
            ageMs: 0,
            throwInMs: C.CLONE_SMOKE_MS,
          },
        ];
      }
      case "yraCage":
      case "yraVortex": {
        const target = getNearestYraTarget(player.x, enemiesRef.current);
        if (!target) return null;
        const base = { id: id(), targetId: target.id, x: target.x, ageMs: 0 };
        if (spell === "yraCage") {
          return [{ ...base, kind: "cage", y: target.y }];
        }
        hit(spell, [target]);
        // Já no ar por outro vórtice: volta para o chão do primeiro.
        const flying = effectsRef.current.find(
          (e) => e.kind === "vortex" && e.targetId === target.id,
        );
        const baseY = flying?.kind === "vortex" ? flying.baseY : target.y;
        return [{ ...base, kind: "vortex", baseY }];
      }
    }
  }

  function getMana(): number {
    return battleManaRef.current?.playerMana ?? Infinity;
  }

  /** O selo escolhido sai: troca para a pose dele e dispara a magia. */
  function release({ pose, spell }: YraSealOption) {
    if (!spell) {
      setPose(pose, C.POSE_MS);
      setMenu("mix");
      return;
    }
    const { cost, cooldownMs } = YRA_SPELLS[spell];
    const spawned = getMana() >= cost ? perform(spell) : null;
    if (!spawned) {
      releasePose();
      return;
    }
    battleManaRef.current?.consumeMana(cost);
    // Um clone por vez: o novo substitui o que ainda estiver em cena.
    const kept =
      spell === "yraClone"
        ? effectsRef.current.filter((e) => e.kind !== "clone")
        : effectsRef.current;
    update([...kept, ...spawned]);
    cooldownsRef.current = {
      ...cooldownsRef.current,
      [spell]: applyCooldownReduction(cooldownMs, cooldownReduction),
    };
    setCooldowns(cooldownsRef.current);
    setPose(pose, spell === "yraHydroPump" ? C.BEAM_MS : C.POSE_MS);
    setMenu(null);
    playSound("whooshWind");
    onUsed();
  }

  const fireBasic = useStableCallback(() => {
    // Presa numa pose de selo ou atordoada, o golpe não sai.
    if (
      !isYra ||
      ALL_PREDICATES.isActionLocked(player.state) ||
      ALL_PREDICATES.isHitReaction(player.state) ||
      isPlayerFrozen(player) ||
      isPlayerParalyzed(player)
    ) {
      return false;
    }
    const dir = player.battleDirection === "left" ? -1 : 1;
    update([
      ...effectsRef.current,
      createBlade(player, dir, { basic: true }),
    ]);
    return true;
  });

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

  function tickPose() {
    const pose = poseRef.current;
    if (!pose) return;
    const interrupted =
      disabledRef.current ||
      ALL_PREDICATES.isHitReaction(player.state) ||
      isPlayerFrozen(player) ||
      isPlayerParalyzed(player);
    if (interrupted) {
      // O jato sai das mãos dela: sem a pose, ele acaba junto.
      update(effectsRef.current.filter((e) => e.kind !== "beam"));
      releasePose();
      return;
    }
    pose.leftMs -= C.TICK_MS;
    if (pose.leftMs > 0) return;
    if (pose.option) release(pose.option);
    else releasePose();
  }

  const tick = useStableCallback(() => {
    if (battleEndedRef.current) {
      clearScene();
      return;
    }
    if (isPausedRef.current) return;

    tickCooldowns();
    tickPose();
    const next: YraEffect[] = [];
    for (const effect of effectsRef.current) {
      const stepped = stepEffect(effect, (created) => next.push(created));
      if (stepped) next.push(stepped);
    }
    update(next);
    portals.tick();
  });

  useEffect(() => {
    if (!isYra) return;
    const id = setGameInterval(tick, C.TICK_MS);
    return () => clearGameInterval(id);
  }, [isYra, tick]);

  // ── Botões ────────────────────────────────────────────────────────────────

  const toggle = useStableCallback(() => {
    if (!usableRef.current || poseRef.current?.option) return;
    if (menu) {
      setMenu(null);
      releasePose();
      return;
    }
    setMenu("seals");
    setPose("yraPreparing", C.POSE_MS);
  });

  function hasTarget(spell: YraSpellId | null): boolean {
    return !needsTarget(spell) || !!getNearestYraTarget(player.x, enemies);
  }

  function getRemainingMs(spell: YraSpellId | null): number {
    return spell ? (cooldowns[spell] ?? 0) : 0;
  }

  function canPick({ spell }: YraSealOption): boolean {
    return (
      usable &&
      getRemainingMs(spell) <= 0 &&
      hasTarget(spell) &&
      (!spell || getMana() >= YRA_SPELLS[spell].cost)
    );
  }

  const pick = useStableCallback((option: YraSealOption) => {
    if (!usableRef.current || poseRef.current?.option || !canPick(option)) {
      return;
    }
    setPose("yraCanalizating", C.CHANNEL_MS, option);
  });

  const options = (isYra && menu ? YRA_SEAL_MENUS[menu] : []).map(
    (option): YraSealButtonState => ({
      option,
      remaining: getRemainingMs(option.spell) / 1000,
      usable: canPick(option),
      reason: hasTarget(option.spell) ? undefined : NO_TARGET_REASON,
    }),
  );

  const visual = useMemo(
    () => ({ effects, portals: portals.portals }),
    [effects, portals.portals],
  );

  return { menu, usable, toggle, options, pick, visual, fireBasic };
}
