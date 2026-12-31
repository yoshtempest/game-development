import {
  PARRY_HITSTOP_MS,
  PARRY_PLANT_MS,
  PARRY_STAGGER_MS,
  PERFECT_SLOW_MS,
  PERFECT_SLOW_SPEED,
  type ParryGrade,
} from "@/gameRules/battle/parry";
import {
  applyHitstop,
  applyTime,
  slowWorldSpec,
} from "@/gameRules/battle/time";
import { isWalkingOnGround } from "@/gameRules/battle/playerStates/isWalkingOnGround";
import { useSoundEffects } from "@/contexts/SoundEffectsContext";
import { logPlay } from "@/utils/replay/audioEventLog";
import { createBattleFeats } from "@/gameRules/battle/skillBonus";
import { useState, useCallback, useRef, useMemo } from "react";
import { battleBehaviors } from "@/gameRules/battle/behaviors/player";
import {
  getPetSkillDefinition,
  PET_SKILL_COOLDOWN_MS,
  pickRaparigaCat,
} from "@/data/characters/pets/petSkills";
import type { RaparigaCatId } from "@/data/characters/pets/petSkills";
import { useLatestRef } from "@/hooks/useLatestRef";
import { usePetSkillCooldown } from "@/hooks/battle/player/pets/petSkill/usePetSkill";
import { usePetPassive } from "@/hooks/battle/player/pets/usePetPassive";

import { useBattleStats } from "@/hooks/battle/stats/useStats";
import { VASTOLORD_MULTIPLIER } from "@/hooks/battle/player/characters/marshadow/vastolordForm/useVastolordForm";
import { VASTOLORD_UNIVERSAL_VAMPIRISM } from "@/data/characters/marshadow/vastolordForm";
import { useBattleHP } from "@/hooks/battle/death/useHP";
import { useBattleCooldowns } from "@/hooks/battle/utilities/useCooldowns";
import { useBattleEffects } from "@/hooks/battle/effects/useEffects";
import { usePlayerBattle } from "@/hooks/battle/player/player/usePlayer";
import { useNpcBattle } from "@/hooks/battle/npc/npc/useNpc";
import { useBattleLifecycle } from "@/hooks/battle/death/lifeCycle/useLifecycle";
import { usePetBattle } from "@/hooks/battle/player/pets/pet/usePet";
import { useDamageNumbers } from "@/hooks/battle/damage/numbers/useNumbers";
import { useExternalDamage } from "@/hooks/battle/damage/external/useExternal";
import { useBlockGauge } from "@/hooks/battle/effects/useBlockGauge";
import {
  addArmor,
  getBlockArmor,
  scaleArmor,
} from "@/gameRules/battle/damage/armor";
import {
  EMPTY_MAHORAGA_ADAPTATION,
  getMahoragaAdaptationArmor,
  registerMahoragaHit,
} from "@/gameRules/battle/mahoragaAdaptation";
import type { MahoragaAdaptation } from "@/gameRules/battle/mahoragaAdaptation";
import type { DamageKind } from "@/utils/types/battle/damageKind";
import {
  getHalfHealReduction,
  HALFHEAL_DURATION_MS,
  getEquippedResistances,
  reduceDurationByResistance,
  reduceTickDamage,
} from "@/gameRules/battle/equipment";
import { getNpcElementTypes } from "@/data/types/npcElementTypes";
import { ARENA_BURN_FRACTION } from "@/data/battle/arenaHazards";
import { getProfessionWeaponDamageMultiplier } from "@/gameRules/professions/weapon";
import { useEnergy } from "@/hooks/battle/effects/energy/useEnergy";
import { useBattleMana } from "@/contexts/Battle/BattleManaContext";
import { gainSpecial } from "@/gameRules/battle/special";
import {
  applyPlayerStatus,
  clearPlayerStatuses,
  STATUS_DURATIONS_MS,
  BLEED_TICK_DAMAGE_RATIO,
  BURN_TICK_DAMAGE_RATIO,
  POISON_TICK_DAMAGE_RATIO,
  type NewPlayerStatus,
} from "@/gameRules/battle/status/statusEffects";
import { getNpcPercentDamage } from "@/gameRules/npc/npcPercentDamage";
import { useStatusDotTicks } from "@/hooks/battle/time/ticks/useStatusDotsTicks";
import { useArenaBurnTicks } from "@/hooks/battle/time/ticks/useArenaBurnTicks";
import { useNpcBleedTicks } from "@/hooks/battle/time/ticks/useNpcBleedTicks";
import { useManaRegenTick } from "@/hooks/battle/time/ticks/useManaRegenTick";
import { useSamuelStamina } from "@/hooks/battle/player/characters/samurion/useStamina";
import { useBerserkerArmor } from "@/hooks/battle/player/characters/samurion/useBerserkerArmor";
import { usePlayerPullAnimation } from "@/hooks/battle/player/usePlayerPullAnimation";
import { useMarshadowCutInEnemie } from "@/hooks/battle/player/characters/marshadow/useMarshadowCutInEnemie";
import { NO_PET_BLIND } from "@/gameRules/battle/petSkill/blind";
import type { PetBlind } from "@/gameRules/battle/petSkill/blind";
import type { BattleSystemProps } from "./types";
import { withWeaponTenacity } from "@/data/characters/samurion/weaponSkills";
import { useNpcVitality } from "@/hooks/battle/npc/useNpcVitality";
import { getFixedNpcHp } from "@/gameRules/battle/npc/npcGuard";

/** Dano por tick do sangramento no NPC quando quem aplicou não define outro. */
const NPC_BLEED_BASE_TICK = 2;

const PARRY_SOUND: SoundId = "swordDeflected";

export function useBattleSystem(props: BattleSystemProps) {
  const {
    playerX,
    playerY,
    npcX,
    npcY,
    npcLevel,
    npcClass,
    npcType,
    playerState,
    difficulty,
    onPlayerDeath,
    onNpcDeath,
    holdNpcDeath,
    timeRef,
    npcStaggerRef,
    playerCooldown,
    playerHitDamageRef,
    registerHitRef,
    setPlayer,
    lastBlockPressRef,
    parryTapsRef,
    npcPhaseRef,
    onBeforeNpcHitRef,
    onBlockRef,
    onDamageTakenRef,
    onDodgeRef,
    onDamageDealtRef,
    onAttackRef,
    onSpecialRef,
    onKokusenRef,
    onBlackFlashRef,
    onCriticalPushRef,
    srGuaxinimOraMultiplierRef,
    vastolordMultiplierRef,
    vastolordActive = false,
    bonusUniversalVampirism = 0,
    petId = null,
    divergentFistRef,
    onDivergentFistConsumedRef,
    onPetSkillRef,
    isMenuRef,
    isPausedRef,
    savedPlayerHP,
    npcStatMultiplier = 1,
    npcArmorBonus = 0,
    npcTrait,
    isAlfa = false,
    npcOverride = null,
    isPvp = false,
    pvpFriendly = false,
    forcedPlayerLevel,
    weapon,
    samuelWeapon,
    berserkerMultiplierRef,
    formArmorMultiplier = 1,
    surviveLethalHitRef,
    lethalProtectionRef,
    machineGamaShieldRef,
    onMachineGamaHit,
    onMachineGamaBreak,
  } = props;

  const [npcPhase, setNpcPhase] = useState(1);
  const { npcCooldown, isEnding } = useBattleCooldowns();

  const stats = useBattleStats({
    npcType,
    npcLevel,
    npcClass,
    difficulty,
    npcPhase,
    npcStatMultiplier,
    npcArmorBonus,
    friendlyLevel100: pvpFriendly,
    forcedLevel: forcedPlayerLevel,
  });
  const {
    player,
    playerClass,
    char,
    totalArmor,
    totalShield,
    vampirism: baseVampirism,
    totalReflect,
    totalMaxHpDamage,
    totalTrueDamage,
    titleBonus,
    getElementDamageBonus,
    playerMaxHp,
    npcMaxHp: tableNpcMaxHp,
    npcDamage,
    npcArmor: tableNpcArmor,
    critRate,
    HITS_TO_SPECIAL,
    hasPet,
    equippedWeaponId,
  } = stats;

  // PvP: o "NPC" é o oponente. Todo o funil (básico, special, habilidades,
  // bloqueio do NPC) lê estes três valores, então o override num ponto só
  // basta para o golpe respeitar a armadura e a tipagem de quem apanha.
  const npcMaxHp =
    npcOverride?.maxHp ?? getFixedNpcHp(npcType) ?? tableNpcMaxHp;

  /**
   * Adaptação do Mahoraga (issue #444): golpe repetido da mesma natureza vira
   * armadura extra naquela coluna. Somar no `npcArmor` aqui é o que faz todo
   * funil que já lê a armadura do NPC respeitar a adaptação. Não volta no
   * rewind de propósito — a roda já girou.
   */
  // Passiva do machado do Escanor (samurion).
  const tenacityReduction = withWeaponTenacity(
    stats.tenacityReduction,
    samuelWeapon,
  );
  const [mahoragaAdaptation, setMahoragaAdaptation] =
    useState<MahoragaAdaptation>(EMPTY_MAHORAGA_ADAPTATION);
  const isMahoraga = npcType === "mahoraga" && !npcOverride;
  const baseNpcArmor = npcOverride?.armor ?? tableNpcArmor;
  const npcArmor = useMemo(
    () =>
      isMahoraga
        ? addArmor(baseNpcArmor, getMahoragaAdaptationArmor(mahoragaAdaptation))
        : baseNpcArmor,
    [isMahoraga, baseNpcArmor, mahoragaAdaptation],
  );
  const adaptiveOnDamageDealtRef = useLatestRef(
    (amount: number, kind?: DamageKind, isCrit?: boolean) => {
      if (isMahoraga && kind) {
        setMahoragaAdaptation((prev) => registerMahoragaHit(prev, kind));
      }
      if (amount > 0) berserker.onHitDealt();
      onDamageDealtRef?.current?.(amount, kind, isCrit);
    },
  );
  const npcElementTypes = npcOverride
    ? npcOverride.elementTypes
    : getNpcElementTypes(npcType);

  /**
   * Vampirismo efetivo da batalha = equipamento + o universal da Forma
   * Vastolord (10%) e o da Forma Vampira da Laricell enquanto estão ativas. A
   * injeção fica aqui, num único ponto, porque TODO caminho de dano do jogador (básico/special via
   * `usePlayerBattle`, habilidades via `battle.vampirism` no `useBattleCombat`,
   * dreno do Domínio, summons) lê este mesmo objeto — não há um segundo funil
   * de cura para manter em sincronia.
   */
  const vampirism = useMemo(() => {
    const formBonus =
      (vastolordActive ? VASTOLORD_UNIVERSAL_VAMPIRISM : 0) +
      bonusUniversalVampirism;
    return formBonus > 0
      ? {
          ...baseVampirism,
          universalVampirism: baseVampirism.universalVampirism + formBonus,
        }
      : baseVampirism;
  }, [baseVampirism, vastolordActive, bonusUniversalVampirism]);

  // O dano guardado pela armadura só pode ser devolvido pelo funil de vida,
  // que nasce mais abaixo; a ref liga os dois.
  const releaseBerserkerRef = useRef<(damage: number) => void>(() => {});
  const berserker = useBerserkerArmor({
    enabled: player.character === "samurion" && samuelWeapon === "gutsSword",
    setPlayer,
    isEndingRef: isEnding,
    isMenuRef,
    isPausedRef,
    multiplierRef: berserkerMultiplierRef,
    onRelease: (damage) => releaseBerserkerRef.current(damage),
  });
  /** Armadura com que o golpe é reduzido: a do equipamento vezes a da forma. */
  const effectiveArmor = useMemo(
    () => scaleArmor(totalArmor, berserker.multiplier * formArmorMultiplier),
    [totalArmor, berserker.multiplier, formArmorMultiplier],
  );

  const { blockGauge, setBlockGauge, blockLimit, resetBlockGauge } =
    useBlockGauge(char.level, getBlockArmor(totalArmor));

  const {
    blockGauge: npcBlockGauge,
    setBlockGauge: setNpcBlockGauge,
    blockLimit: npcBlockLimit,
    resetBlockGauge: resetNpcBlockGauge,
  } = useBlockGauge(npcLevel, getBlockArmor(npcArmor));

  const behavior = (battleBehaviors[player.character] ||
    battleBehaviors.default)!;

  const elementDamageBonus = getElementDamageBonus(npcElementTypes);

  const professionWeaponMultiplier = equippedWeaponId
    ? getProfessionWeaponDamageMultiplier(equippedWeaponId, npcElementTypes)
    : 1;

  const professionElementDamageBonus =
    elementDamageBonus * professionWeaponMultiplier;

  const halfHealReduction = getHalfHealReduction(player.character);
  const equippedResistances = getEquippedResistances(player.character);
  const bleedTickDamage = getNpcPercentDamage(
    npcDamage,
    BLEED_TICK_DAMAGE_RATIO,
  );
  const burnTickDamage = reduceTickDamage(
    getNpcPercentDamage(npcDamage, BURN_TICK_DAMAGE_RATIO),
    equippedResistances.heat,
  );
  const arenaBurnFraction = ARENA_BURN_FRACTION[npcType] ?? 0;
  const arenaBurnTickDamage =
    arenaBurnFraction > 0
      ? reduceTickDamage(
          Math.ceil(playerMaxHp * arenaBurnFraction),
          equippedResistances.heat,
        )
      : 0;
  const poisonTickDamage = getNpcPercentDamage(
    npcDamage,
    POISON_TICK_DAMAGE_RATIO,
  );
  const onHalfHeal =
    halfHealReduction > 0
      ? () => {
          setPlayer((p) => ({
            ...p,
            halfHealUntil: Date.now() + HALFHEAL_DURATION_MS,
          }));
        }
      : undefined;

  const effects = useBattleEffects({ character: player.character });

  const { damageNumbers, spawnDamageNumber, clearDamageNumbers } =
    useDamageNumbers();
  const spawnDamageRef = useLatestRef(spawnDamageNumber);

  const bleedXRef = useLatestRef(playerX);
  const bleedYRef = useLatestRef(playerY);
  const bleedUntilRef = useLatestRef(player.bleedUntil);
  const burnUntilRef = useLatestRef(player.burnUntil);
  const poisonUntilRef = useLatestRef(player.poisonUntil);

  const npcBleedUntilRef = useRef(0);
  const npcBleedTickDamageRef = useRef(NPC_BLEED_BASE_TICK);
  const npcBleedXRef = useLatestRef(npcX);
  const npcBleedYRef = useLatestRef(npcY);

  /** Preenchido pelo useMarshadowCutInEnemie (disparado no ataque do marshadow). */
  const marshadowCutInTriggerRef = useRef<() => void>(() => {});

  const {
    playerHP,
    setPlayerHP,
    npcHP,
    npcHPRef,
    setNpcHP: rawSetNpcHP,
    playerShield,
    setPlayerShield,
  } = useBattleHP(
    playerMaxHp,
    npcMaxHp,
    totalShield,
    savedPlayerHP,
    char.level,
    player.character,
  );

  const { setNpcHP, isEgg: isNpcEgg } = useNpcVitality({
    npcType,
    npcPhase,
    isAlfa,
    trait: npcTrait,
    npcX,
    npcY,
    npcMaxHp,
    npcHPRef,
    setRawNpcHP: rawSetNpcHP,
    spawnDamageRef,
    npcStaggerRef,
    isPausedRef,
    disabled: npcOverride != null,
  });

  const energy = useEnergy(player, playerMaxHp, setPlayerShield);

  const battleMana = useBattleMana();
  const battleManaRef = useLatestRef(battleMana);

  const petSkillDef = petId ? getPetSkillDefinition(petId) : null;
  const petIsBattle =
    hasPet && petSkillDef !== null && petSkillDef.role !== "montaria";

  // A Rapariga sorteia o gato antes do uso: o botão mostra exatamente o que
  // será invocado. O trigger consome esse gato e já prepara o próximo.
  const [nextRaparigaCat, setNextRaparigaCat] = useState<RaparigaCatId | null>(
    () =>
      petSkillDef?.skillEffect.kind === "summonCat" ? pickRaparigaCat() : null,
  );

  const { oneHitShieldRef, reset: resetPetPassive } = usePetPassive({
    passiveEffect: petSkillDef?.passiveEffect ?? null,
    enabled: petIsBattle,
    isPaused: isEnding.current,
  });

  /** Até quando o próximo básico aproveita a brecha do parry perfeito. */
  const riposteUntilRef = useRef(0);

  const playerBattle = usePlayerBattle({
    riposteUntilRef,
    player,
    playerClass,
    char,
    behavior,
    playerX,
    playerY,
    npcX,
    npcY,
    playerState,
    npcClass,
    npcElementTypes,
    HITS_TO_SPECIAL,
    setNpcHP,
    setPlayerHP,
    playerHP,
    playerMaxHp,
    vampirism,
    totalMaxHpDamage,
    totalTrueDamage,
    isPvp,
    playerCooldown,
    playerHitDamageRef,
    isEnding,
    spawnPiercing: effects.spawnPiercing,
    triggerExplosion: effects.triggerExplosion,
    titleDamageBonus: titleBonus.damage,
    elementDamageBonus: professionElementDamageBonus,
    critRate: stats.critRate,
    npcArmor,
    spawnDamageRef,
    timeRef,
    registerHitRef,
    setPlayer,
    onBeforeNpcHitRef,
    onDamageDealtRef: adaptiveOnDamageDealtRef,
    onAttackRef,
    onSpecialRef,
    onKokusenRef,
    onBlackFlashRef,
    onCriticalPushRef,
    onHalfHeal,
    srGuaxinimOraMultiplierRef,
    vastolordMultiplierRef,
    divergentFistRef,
    onDivergentFistConsumedRef,
    weapon,
    onMarshadowDefaultHitRef: marshadowCutInTriggerRef,
  });

  /**
   * Parry conta como acerto para carregar o special — mesma regra de
   * `onBasicHit` nos behaviors de personagem (`gameRules/battle/behaviors`).
   * Declarado uma vez porque o bloqueio do player e o do NPC o consomem.
   */
  const { setDelicia } = playerBattle;
  const featsRef = useRef(createBattleFeats());
  const { playSound } = useSoundEffects();
  const onParry = useCallback(
    (grade: ParryGrade, attackerX?: number) => {
      featsRef.current.parries += 1;
      playSound(PARRY_SOUND);
      logPlay(PARRY_SOUND);
      navigator.vibrate?.(grade === "perfect" ? [30, 30, 60] : 30);
      timeRef.current = applyHitstop(timeRef.current, PARRY_HITSTOP_MS[grade]);
      if (grade === "perfect") {
        riposteUntilRef.current = Date.now() + PARRY_STAGGER_MS.perfect;
        timeRef.current = applyTime(
          timeRef.current,
          slowWorldSpec("perfectParry", PERFECT_SLOW_MS, {
            speed: PERFECT_SLOW_SPEED,
            cooldown: 1,
          }),
        );
      }
      setDelicia((d) => gainSpecial(d, HITS_TO_SPECIAL));
      if (attackerX === undefined) return;
      // O toque para longe vira o personagem de costas: sem desvirar, o
      // revide do parry sairia para o lado errado.
      if (parryTapsRef) {
        parryTapsRef.current.plantedUntil = Date.now() + PARRY_PLANT_MS;
      }
      setPlayer((p) => ({
        ...p,
        battleDirection: attackerX > p.x ? "right" : "left",
        // Andando ele não ataca: parado, o revide sai na hora.
        state: isWalkingOnGround(p) ? "idle" : p.state,
      }));
    },
    [setDelicia, HITS_TO_SPECIAL, setPlayer, playSound, timeRef, parryTapsRef],
  );

  const { damagePlayerHp, damagePlayer } = useExternalDamage({
    playerX,
    playerY,
    player,
    totalArmor: vastolordActive
      ? scaleArmor(effectiveArmor, VASTOLORD_MULTIPLIER)
      : effectiveArmor,
    absorbDamageRef: berserker.absorbDamageRef,
    blockGauge,
    playerShield,
    playerHP,
    playerMaxHp,
    setPlayerHP,
    setPlayerShield,
    setBlockGauge,
    setPlayer,
    spawnDamageRef,
    onBlockRef,
    oneHitShieldRef,
    lastBlockPressRef,
    parryTapsRef,
    onParry,
    onDamageTaken: () => {
      featsRef.current.hitsTaken += 1;
      energy.consumeOnDamage();
    },
    surviveLethalHitRef,
    lethalProtectionRef,
    machineGamaShieldRef,
    onMachineGamaHit,
    onMachineGamaBreak,
  });
  releaseBerserkerRef.current = (damage) => {
    // É a soma dos golpes que a armadura segurou, não um golpe só.
    damagePlayerHp(damage, { uncapped: true });
    spawnDamageRef.current?.(damage, playerX, playerY, "summon");
  };

  const {
    pet,
    setPet,
    resetPet,
    triggerJumpAttack,
    triggerTeleportBite,
    triggerInvoke: triggerPetInvoke,
  } = usePetBattle({
    enabled: petIsBattle,
    playerX,
    playerY,
    npcX,
    isPaused: isEnding.current,
    spriteNpcType: petSkillDef?.battleSprite ?? "goat",
  });

  const triggerPetSkillWithCat = useCallback(() => {
    onPetSkillRef?.current?.(nextRaparigaCat ?? undefined);
    if (petSkillDef?.skillEffect.kind === "summonCat") {
      setNextRaparigaCat(pickRaparigaCat());
    }
  }, [nextRaparigaCat, onPetSkillRef, petSkillDef]);

  const {
    remaining: petSkillRemaining,
    ready: petSkillReady,
    trigger: triggerPetSkill,
    reset: resetPetSkill,
  } = usePetSkillCooldown({
    enabled: petIsBattle,
    cooldownMs: petSkillDef?.skill.cooldownMs ?? PET_SKILL_COOLDOWN_MS,
    isPaused: isEnding.current,
    isPausedRef,
    onTrigger: triggerPetSkillWithCat,
  });

  /**
   * Cegueira do Tornado de Terra (pet Peru) no NPC principal e em cada summon
   * inimigo. Nasce aqui porque o funil de golpe do NPC (`useNpcBattle`) é
   * deste hook; o pet escreve e a IA dos summons lê pelo retorno.
   */
  const npcPetBlindRef = useRef<PetBlind>(NO_PET_BLIND);
  const summonsPetBlindRef = useRef<Record<string, PetBlind>>({});

  const npcBattle = useNpcBattle({
    npcLevel,
    npcClass,
    playerClass,
    playerLevel: char.level,
    playerX,
    playerY,
    npcX,
    npcY,
    player,
    totalArmor: effectiveArmor,
    damagePlayerHp,
    setPlayer,
    setNpcHP,
    totalReflect,
    vampirism,
    playerMaxHp,
    setPlayerHP,
    npcCooldown,
    difficulty,
    isEnding,
    spawnDamageRef,
    timeRef,
    npcStaggerRef,
    blockGauge,
    setBlockGauge,
    lastBlockPressRef,
    parryTapsRef,
    onBlockRef,
    titleEnemyMissChance: titleBonus.enemyMissChance,
    onDamageTakenRef,
    onDodgeRef,
    onHalfHeal,
    onParry,
    npcType,
    npcHp: npcHP,
    npcMaxHp,
    npcPhase,
    tenacityReduction,
    luckBonus: stats.luckBonus,
    statMultiplier: npcStatMultiplier,
    petBlindRef: npcPetBlindRef,
  });

  const { isNpcDying } = useBattleLifecycle({
    playerHP,
    npcHP,
    npcClass,
    npcType,
    setNpcPhase,
    npcPhaseRef,
    setNpcHP,
    npcMaxHp,
    onPlayerDeath,
    onNpcDeath,
    isEnding,
    holdNpcDeath,
  });

  useStatusDotTicks({
    isEnding,
    isMenuRef,
    isPausedRef,
    setPlayerHP,
    lethalProtectionRef,
    absorbDamageRef: berserker.absorbDamageRef,
    spawnDamageRef,
    bleedTickDamage,
    burnTickDamage,
    poisonTickDamage,
    bleedXRef,
    bleedYRef,
    bleedUntilRef,
    burnUntilRef,
    poisonUntilRef,
  });

  useArenaBurnTicks({
    tickDamage: arenaBurnTickDamage,
    isEnding,
    isMenuRef,
    isPausedRef,
    setPlayerHP,
    lethalProtectionRef,
    absorbDamageRef: berserker.absorbDamageRef,
    spawnDamageRef,
    playerXRef: bleedXRef,
    playerYRef: bleedYRef,
  });

  useNpcBleedTicks({
    isEnding,
    isMenuRef,
    isPausedRef,
    setNpcHP,
    spawnDamageRef,
    npcBleedXRef,
    npcBleedYRef,
    npcBleedUntilRef,
    npcBleedTickDamageRef,
  });

  usePlayerPullAnimation(setPlayer, isMenuRef);

  useManaRegenTick(
    battleManaRef,
    isEnding,
    isMenuRef,
    player.character !== "natsuki" && player.character !== "samurion",
    isPausedRef,
  );

  useSamuelStamina({
    player,
    battleManaRef,
    isEndingRef: isEnding,
    isMenuRef,
    isPausedRef,
  });

  /**
   * Aplica sangramento no NPC principal. Com um sangramento ainda ativo, o
   * tick mais forte prevalece: reaplicar um sangramento fraco (marshadow) não
   * pode apagar o bônus de estrelas do hungryDeath no meio do efeito.
   */
  const applyNpcBleed = useCallback(
    (durationMs: number, tickDamage: number = NPC_BLEED_BASE_TICK) => {
      const now = Date.now();
      const stillBleeding = npcBleedUntilRef.current > now;
      npcBleedTickDamageRef.current = stillBleeding
        ? Math.max(npcBleedTickDamageRef.current, tickDamage)
        : tickDamage;
      npcBleedUntilRef.current = Math.max(
        npcBleedUntilRef.current,
        now + durationMs,
      );
    },
    [],
  );

  // CutInEnemie do marshadow (forma padrão): sprite sobre o NPC atingido + chance
  // acumulativa de sangramento. Estado renderizado via `battle.cutInEnemie` e
  // `battle.npcBleeding`.
  const marshadowCutIn = useMarshadowCutInEnemie({ isEnding, applyNpcBleed });
  marshadowCutInTriggerRef.current = marshadowCutIn.trigger;

  const resetBattle = () => {
    featsRef.current = createBattleFeats();
    setPlayerHP(playerMaxHp);
    setPlayerShield(totalShield);
    resetBlockGauge();
    resetNpcBlockGauge();
    setNpcHP(npcMaxHp);
    setNpcPhase(1);
    playerBattle.setDelicia(0);
    playerBattle.setStacks(0);
    effects.resetEffects();
    clearDamageNumbers();
    playerCooldown.current = true;
    npcCooldown.current = true;
    isEnding.current = false;
    behavior.reset?.({
      setStacks: playerBattle.setStacks,
      setDelicia: playerBattle.setDelicia,
    });
    resetPet();
    resetPetSkill();
    resetPetPassive();
    npcBleedUntilRef.current = 0;
    npcBleedTickDamageRef.current = NPC_BLEED_BASE_TICK;
    marshadowCutIn.reset();
    energy.resetEnergy();
    berserker.reset();
    battleMana?.resetMana();
    setPlayer((p) => ({
      ...clearPlayerStatuses(p),
      halfHealUntil: 0,
      pullFromX: 0,
      pullToX: 0,
      pullStartTime: 0,
      pullDuration: 300,
      grabbedUntil: 0,
    }));
  };

  const applyStatus = useCallback(
    (status: NewPlayerStatus, durationMs?: number) => {
      setPlayer((p) => {
        const base = durationMs ?? STATUS_DURATIONS_MS[status];
        const resistance =
          status === "burn"
            ? equippedResistances.heat
            : status === "freeze"
              ? equippedResistances.cold
              : status === "blind"
                ? equippedResistances.blind
                : 0;
        const reduced = reduceDurationByResistance(base, resistance);
        if (reduced <= 0) return p;
        return applyPlayerStatus(p, status, reduced);
      });
    },
    [
      setPlayer,
      equippedResistances.heat,
      equippedResistances.cold,
      equippedResistances.blind,
    ],
  );

  return {
    playerHP,
    setPlayerHP,
    playerMaxHp,
    playerShield,
    setPlayerShield,
    energy: energy.enabled ? energy.energy : undefined,
    spendEnergy: energy.spendEnergy,
    mana: battleMana?.playerMana,
    manaMax: battleMana?.playerMaxMana,
    npcHP,
    setNpcHP,
    npcMaxHp,
    isNpcEgg,
    npcPhase,
    setNpcPhase,
    delicia: playerBattle.delicia,
    setDelicia: playerBattle.setDelicia,
    hitsToSpecial: HITS_TO_SPECIAL,
    playerHit: playerBattle.playerHit,
    specialHit: playerBattle.specialHit,
    npcMeleeHit: npcBattle.npcMeleeHit,
    npcRangedHit: npcBattle.npcRangedHit,
    npcBurstHit: npcBattle.npcBurstHit,
    npcThrowHit: npcBattle.npcThrowHit,
    npcFixedHit: npcBattle.npcFixedHit,
    npcUnblockableHit: npcBattle.npcUnblockableHit,
    resetBattle,
    /** Golpes levados e parries desta luta (bônus de XP). */
    featsRef,
    damagePlayer,
    damagePlayerHp,
    isNpcDying,
    playerCooldown,
    isEnding,
    piercings: effects.piercings,
    isExploding: effects.isExploding,
    cutInEnemie: marshadowCutIn.cutInEnemie,
    npcBleeding: marshadowCutIn.npcBleeding,
    /** Dispara o CutInEnemie do marshadow sobre o NPC principal (com chance de sangrar). */
    marshadowCutInTrigger: marshadowCutIn.trigger,
    pet,
    setPet,
    triggerJumpAttack,
    triggerTeleportBite,
    triggerPetInvoke,
    applyNpcBleed,
    npcPetBlindRef,
    summonsPetBlindRef,
    petSkill: petSkillDef
      ? {
          definition: petSkillDef,
          remaining: petSkillRemaining,
          ready: petSkillReady,
          trigger: triggerPetSkill,
          nextCatId:
            petSkillDef.skillEffect.kind === "summonCat"
              ? nextRaparigaCat
              : null,
        }
      : null,
    damageNumbers,
    spawnDamageNumber,
    char,
    critRate,
    totalArmor,
    npcArmor,
    npcDamage,
    vampirism,
    totalReflect,
    titleDamageBonus: titleBonus.damage,
    elementDamageBonus: professionElementDamageBonus,
    blockGauge,
    blockLimit,
    npcBlockGauge,
    setNpcBlockGauge,
    npcBlockLimit,
    tenacityReduction,
    halfHealReduction,
    applyStatus,
    berserker,
  };
}
