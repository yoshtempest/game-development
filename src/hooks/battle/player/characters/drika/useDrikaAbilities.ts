import { useCallback, useEffect, useRef, useState } from "react";
import type { Dispatch, RefObject, SetStateAction } from "react";

import type { DrikaArm } from "@/data/characters/drika/drikaArms";
import { ProjectileConstants } from "@/data/projectile";
import {
  DRIKA_HOLD_STEP_MS,
  DRIKA_MAX_SOULS,
  getHoldSoulsToConsume,
  getSoulDamageMultiplier,
  getSoulGainChance,
  isSoulReinforced,
} from "@/gameRules/battle/characters/drika/souls";
import { useLatestRef } from "@/hooks/useLatestRef";
import { clearGameInterval, setGameInterval } from "@/utils/gameTicker";
import type { NPCBattleState } from "@/utils/types/npc/npc";

export type DrikaSoulAbilityId =
  | "throwScythe"
  | "bloodBurst"
  | "divineBullet"
  | "swordsPrison";

export type DrikaSpinScythe = {
  x: number;
  y: number;
  frame: number;
  direction: "left" | "right";
};

export type DrikaBloodPool = {
  id: number;
  x: number;
  y: number;
};

export type DrikaDivineBullet = {
  x: number;
  y: number;
  direction: "left" | "right";
};

export type DrikaSwordsPrison = {
  x: number;
  y: number;
};

export type DrikaVisuals = {
  spinScythe: DrikaSpinScythe | null;
  bloodPools: DrikaBloodPool[];
  divineBullet: DrikaDivineBullet | null;
  swordsPrison: DrikaSwordsPrison | null;
};

export type DrikaAbilitiesApi = {
  souls: number;
  chargingAbility: DrikaSoulAbilityId | null;
  chargingSouls: number;
  throwingScythe: boolean;
  visuals: DrikaVisuals;
  beginCharge: (ability: DrikaSoulAbilityId) => void;
  releaseCharge: (ability: DrikaSoulAbilityId) => void;
  cancelCharge: () => void;
  canUse: (ability: DrikaSoulAbilityId) => boolean;
  onBasicHit: (
    amount: number,
    isCrit: boolean,
    targetX: number,
    targetY: number,
  ) => void;
  reset: () => void;
};

type Props = {
  enabled: boolean;
  arm: DrikaArm | undefined;
  player: Player;
  npc: NPCBattleState;
  summons: SummonedNpc[];
  playerMaxHp: number;
  setPlayerHP: Dispatch<SetStateAction<number>>;
  freezeActionsUntilRef: RefObject<number>;
  isPausedRef: RefObject<boolean>;
  battleEndedRef: RefObject<boolean>;
  npcRootedUntilRef: RefObject<number>;
  rootedSummonsUntilRef: RefObject<Record<string, number>>;
  playSound: (sound: SoundId) => void;
  startSpecialIntro: (
    character: string,
    onActivate: () => void,
    ability?: string,
    form?: undefined,
    onCancel?: () => void,
    backgroundFile?: string,
  ) => boolean;
  areaHit: (
    abilityId: string,
    centerX: number,
    centerY: number,
    radius: number,
    multiplier: number,
  ) => void;
  onUsed: () => void;
};

const SCYTHE_TICK_MS = 25;
const SCYTHE_TOTAL_MS = 2500;
const SCYTHE_SLOW_FACTOR = 0.65;
const SCYTHE_HIT_RADIUS = 95;
const SCYTHE_BASE_MULT = 0.22;
const MAX_BLOOD_POOLS = 6;
const DIVINE_BULLET_SPEED = 24;
const SWORDS_PRISON_BASE_MS = 2500;

export function useDrikaAbilities({
  enabled,
  arm,
  player,
  npc,
  summons,
  playerMaxHp,
  setPlayerHP,
  freezeActionsUntilRef,
  isPausedRef,
  battleEndedRef,
  npcRootedUntilRef,
  rootedSummonsUntilRef,
  playSound,
  startSpecialIntro,
  areaHit,
  onUsed,
}: Props): DrikaAbilitiesApi {
  const [souls, setSouls] = useState(0);
  const [chargingAbility, setChargingAbility] =
    useState<DrikaSoulAbilityId | null>(null);
  const [chargingSouls, setChargingSouls] = useState(0);
  const [throwingScythe, setThrowingScythe] = useState(false);
  const [spinScythe, setSpinScythe] = useState<DrikaSpinScythe | null>(null);
  const [bloodPools, setBloodPools] = useState<DrikaBloodPool[]>([]);
  const [divineBullet, setDivineBullet] = useState<DrikaDivineBullet | null>(
    null,
  );
  const [swordsPrison, setSwordsPrison] = useState<DrikaSwordsPrison | null>(
    null,
  );

  const soulsRef = useLatestRef(souls);
  const armRef = useLatestRef(arm);
  const playerRef = useLatestRef(player);
  const npcRef = useLatestRef(npc);
  const summonsRef = useLatestRef(summons);
  const bloodPoolsRef = useLatestRef(bloodPools);
  const playSoundRef = useLatestRef(playSound);
  const areaHitRef = useLatestRef(areaHit);
  const onUsedRef = useLatestRef(onUsed);
  const startIntroRef = useLatestRef(startSpecialIntro);

  const chargeStartRef = useRef<number | null>(null);
  const chargeAbilityRef = useRef<DrikaSoulAbilityId | null>(null);
  const nextPoolIdRef = useRef(1);
  const scytheActiveRef = useRef(false);
  const bulletActiveRef = useRef(false);
  const prisonTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const rollAddSoul = useCallback(
    (isCrit: boolean, isThrowScythe = false) => {
      if (!enabled) return;
      const chance = getSoulGainChance({ isCrit, isThrowScythe });
      if (Math.random() < chance) {
        setSouls((prev) => Math.min(DRIKA_MAX_SOULS, prev + 1));
      }
    },
    [enabled],
  );

  const onBasicHit = useCallback(
    (amount: number, isCrit: boolean, targetX: number, targetY: number) => {
      if (!enabled) return;
      if (bulletActiveRef.current && amount > 0) {
        const heal = Math.max(1, Math.round(amount * 0.5));
        setPlayerHP((hp) => Math.min(playerMaxHp, hp + heal));
      }
      if (scytheActiveRef.current) {
        rollAddSoul(isCrit, true);
        return;
      }
      rollAddSoul(isCrit, false);
      if (armRef.current === "withKnife") {
        setBloodPools((prev) => {
          const next = [
            ...prev,
            { id: nextPoolIdRef.current++, x: targetX, y: targetY },
          ];
          return next.slice(-MAX_BLOOD_POOLS);
        });
      }
    },
    [enabled, playerMaxHp, setPlayerHP, rollAddSoul, armRef],
  );

  const canUse = useCallback(
    (ability: DrikaSoulAbilityId): boolean => {
      if (!enabled || soulsRef.current < 1) return false;
      if (isPausedRef.current || battleEndedRef.current) return false;
      if (scytheActiveRef.current) return false;
      if (ability === "throwScythe") return armRef.current === "withScythe";
      if (ability === "bloodBurst") return bloodPoolsRef.current.length > 0;
      if (ability === "divineBullet")
        return armRef.current === "withPistol" && !bulletActiveRef.current;
      if (ability === "swordsPrison") return armRef.current === "withPistol";
      return false;
    },
    [enabled, soulsRef, isPausedRef, battleEndedRef, armRef, bloodPoolsRef],
  );

  const launchThrowScythe = useCallback(
    (mult: number) => {
      scytheActiveRef.current = true;
      setThrowingScythe(true);
      const originX = playerRef.current.x;
      const originY = playerRef.current.y - 36;
      const dir: "left" | "right" =
        playerRef.current.battleDirection === "left" ? "left" : "right";
      const targetX = Math.max(
        60,
        Math.min(
          ProjectileConstants.MAP_WIDTH - 60,
          Math.abs(npcRef.current.x - originX) <= 500
            ? npcRef.current.x
            : originX + (dir === "left" ? -340 : 340),
        ),
      );
      const halfMs = SCYTHE_TOTAL_MS / 2;
      let progressMs = 0;
      let frame = 0;
      freezeActionsUntilRef.current = Infinity;
      setSpinScythe({ x: originX, y: originY, frame: 0, direction: dir });

      const id = setGameInterval(() => {
        if (battleEndedRef.current) {
          clearGameInterval(id);
          scytheActiveRef.current = false;
          setThrowingScythe(false);
          setSpinScythe(null);
          freezeActionsUntilRef.current = 0;
          return;
        }
        if (isPausedRef.current) return;

        const t =
          progressMs <= halfMs
            ? progressMs / halfMs
            : Math.max(0, 1 - (progressMs - halfMs) / halfMs);
        const curX = originX + (targetX - originX) * t;
        const curY = originY;

        const overlapsNpc = Math.abs(npcRef.current.x - curX) <= SCYTHE_HIT_RADIUS;
        const overlapsSummon = summonsRef.current.some(
          (s) => !s.isDying && s.hp > 0 && Math.abs(s.x - curX) <= SCYTHE_HIT_RADIUS,
        );
        const overlapsAny = overlapsNpc || overlapsSummon;

        frame = (frame + 1) % 5;
        setSpinScythe({ x: curX, y: curY, frame, direction: dir });

        if (overlapsAny) {
          areaHitRef.current(
            "throwScythe",
            curX,
            curY,
            SCYTHE_HIT_RADIUS,
            SCYTHE_BASE_MULT * mult,
          );
        }

        progressMs += overlapsAny
          ? SCYTHE_TICK_MS * SCYTHE_SLOW_FACTOR
          : SCYTHE_TICK_MS;

        if (progressMs >= SCYTHE_TOTAL_MS) {
          clearGameInterval(id);
          scytheActiveRef.current = false;
          setThrowingScythe(false);
          setSpinScythe(null);
          freezeActionsUntilRef.current = 0;
        }
      }, SCYTHE_TICK_MS);
    },
    [
      areaHitRef,
      battleEndedRef,
      freezeActionsUntilRef,
      isPausedRef,
      npcRef,
      playerRef,
      summonsRef,
    ],
  );

  const launchBloodBurst = useCallback(
    (mult: number) => {
      const pools = bloodPoolsRef.current;
      if (pools.length === 0) return;
      playSoundRef.current("explosion");
      const perPoolMult = (0.75 + pools.length * 0.25) * mult;
      for (const pool of pools) {
        areaHitRef.current("bloodBurst", pool.x, pool.y, 130, perPoolMult);
      }
      setBloodPools([]);
    },
    [areaHitRef, bloodPoolsRef, playSoundRef],
  );

  const launchDivineBullet = useCallback(
    (mult: number) => {
      bulletActiveRef.current = true;
      const dir: "left" | "right" =
        playerRef.current.battleDirection === "left" ? "left" : "right";
      let x = playerRef.current.x + (dir === "left" ? -30 : 30);
      const y = playerRef.current.y - 42;
      let hitMain = false;
      const hitSummons = new Set<string>();
      playSoundRef.current("shot");
      setDivineBullet({ x, y, direction: dir });

      const id = setGameInterval(() => {
        if (battleEndedRef.current) {
          clearGameInterval(id);
          bulletActiveRef.current = false;
          setDivineBullet(null);
          return;
        }
        if (isPausedRef.current) return;

        x += dir === "left" ? -DIVINE_BULLET_SPEED : DIVINE_BULLET_SPEED;
        setDivineBullet({ x, y, direction: dir });

        if (!hitMain && Math.abs(npcRef.current.x - x) <= 65) {
          hitMain = true;
          areaHitRef.current("divineBullet", x, y, 80, 1.4 * mult);
        } else {
          const hitNewSummon = summonsRef.current.find(
            (s) =>
              !s.isDying &&
              s.hp > 0 &&
              !hitSummons.has(s.id) &&
              Math.abs(s.x - x) <= 65,
          );
          if (hitNewSummon) {
            hitSummons.add(hitNewSummon.id);
            areaHitRef.current("divineBullet", x, y, 80, 1.4 * mult);
          }
        }

        if (x < -80 || x > ProjectileConstants.MAP_WIDTH + 80) {
          clearGameInterval(id);
          bulletActiveRef.current = false;
          setDivineBullet(null);
        }
      }, 20);
    },
    [
      areaHitRef,
      battleEndedRef,
      isPausedRef,
      npcRef,
      playerRef,
      playSoundRef,
      summonsRef,
    ],
  );

  const launchSwordsPrison = useCallback(
    (mult: number) => {
      playSoundRef.current("explosion");
      const targetX = npcRef.current.x;
      const targetY = npcRef.current.y;
      const durationMs = Math.round(SWORDS_PRISON_BASE_MS * mult);
      const until = Date.now() + durationMs;

      areaHitRef.current("swordsPrison", targetX, targetY, 130, 1.3 * mult);
      npcRootedUntilRef.current = Math.max(npcRootedUntilRef.current, until);
      for (const s of summonsRef.current) {
        if (!s.isDying && s.hp > 0 && Math.abs(s.x - targetX) <= 130) {
          rootedSummonsUntilRef.current[s.id] = Math.max(
            rootedSummonsUntilRef.current[s.id] ?? 0,
            until,
          );
        }
      }

      setSwordsPrison({ x: targetX, y: targetY });
      if (prisonTimerRef.current) clearTimeout(prisonTimerRef.current);
      prisonTimerRef.current = setTimeout(() => {
        setSwordsPrison(null);
        prisonTimerRef.current = null;
      }, durationMs);
    },
    [
      areaHitRef,
      npcRef,
      npcRootedUntilRef,
      playSoundRef,
      rootedSummonsUntilRef,
      summonsRef,
    ],
  );

  const executeAbility = useCallback(
    (ability: DrikaSoulAbilityId, soulsToSpend: number) => {
      if (!canUse(ability)) return;
      const spent = Math.max(1, Math.min(soulsRef.current, soulsToSpend));
      setSouls((prev) => Math.max(0, prev - spent));
      onUsedRef.current();

      const mult = getSoulDamageMultiplier(spent);
      const run = () => {
        if (ability === "throwScythe") launchThrowScythe(mult);
        else if (ability === "bloodBurst") launchBloodBurst(mult);
        else if (ability === "divineBullet") launchDivineBullet(mult);
        else if (ability === "swordsPrison") launchSwordsPrison(mult);
      };

      if (isSoulReinforced(spent)) {
        const started = startIntroRef.current(
          "drika",
          run,
          ability,
          undefined,
          undefined,
          "backgroundOfReforcedEnergy.webp",
        );
        if (!started) run();
        return;
      }

      run();
    },
    [
      canUse,
      soulsRef,
      onUsedRef,
      launchThrowScythe,
      launchBloodBurst,
      launchDivineBullet,
      launchSwordsPrison,
      startIntroRef,
    ],
  );

  const beginCharge = useCallback(
    (ability: DrikaSoulAbilityId) => {
      if (!canUse(ability)) return;
      chargeAbilityRef.current = ability;
      chargeStartRef.current = Date.now();
      setChargingAbility(ability);
      setChargingSouls(1);
    },
    [canUse],
  );

  const cancelCharge = useCallback(() => {
    chargeAbilityRef.current = null;
    chargeStartRef.current = null;
    setChargingAbility(null);
    setChargingSouls(0);
  }, []);

  const releaseCharge = useCallback(
    (ability: DrikaSoulAbilityId) => {
      if (chargeAbilityRef.current !== ability || chargeStartRef.current == null) {
        return;
      }
      const holdMs = Date.now() - chargeStartRef.current;
      const spent = getHoldSoulsToConsume(holdMs, soulsRef.current);
      cancelCharge();
      if (spent > 0) executeAbility(ability, spent);
    },
    [cancelCharge, executeAbility, soulsRef],
  );

  // Atualiza visualmente quantas almas estão sendo carregadas enquanto segura.
  useEffect(() => {
    if (!chargingAbility) return;
    const id = setGameInterval(() => {
      if (chargeStartRef.current == null) return;
      const holdMs = Date.now() - chargeStartRef.current;
      setChargingSouls(getHoldSoulsToConsume(holdMs, soulsRef.current));
    }, Math.min(100, DRIKA_HOLD_STEP_MS));
    return () => clearGameInterval(id);
  }, [chargingAbility, soulsRef]);

  const reset = useCallback(() => {
    cancelCharge();
    scytheActiveRef.current = false;
    bulletActiveRef.current = false;
    setSouls(0);
    setThrowingScythe(false);
    setSpinScythe(null);
    setBloodPools([]);
    setDivineBullet(null);
    setSwordsPrison(null);
    if (prisonTimerRef.current) {
      clearTimeout(prisonTimerRef.current);
      prisonTimerRef.current = null;
    }
  }, [cancelCharge]);

  useEffect(() => {
    return () => {
      if (prisonTimerRef.current) clearTimeout(prisonTimerRef.current);
    };
  }, []);

  return {
    souls,
    chargingAbility,
    chargingSouls,
    throwingScythe,
    visuals: {
      spinScythe,
      bloodPools,
      divineBullet,
      swordsPrison,
    },
    beginCharge,
    releaseCharge,
    cancelCharge,
    canUse,
    onBasicHit,
    reset,
  };
}
