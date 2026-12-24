import { useCallback, useEffect, useRef, useState } from "react";
import { useBattleCore } from "@/hooks/battle/main/battleCore/useBattleCore";
import { getMachineGamaHead } from "@/gameRules/battle/characters/babidi/machineGamaHead";
import { useLatestRef } from "@/hooks/useLatestRef";
import { useThrowAnimation } from "@/hooks/battle/throw/useThrowAnimation";
import { useSpecialIntro } from "@/hooks/battle/modals/specialIntro/useSpecialIntro";
import { useBabidiEnergyAttack } from "@/hooks/battle/player/characters/babidi/energyAttack/useEnergyAttack";
import { useBabidiMissile } from "@/hooks/battle/player/characters/babidi/missile/useMissile";
import { useBattleControls } from "@/hooks/battle/controls/useControls";
import { useBattleDamage } from "@/hooks/battle/main/battleDamage/useBattleDamage";
import { useBattleEntities } from "@/hooks/battle/main/battleEntities/useBattleEntities";
import { useBattleCombatActions } from "@/hooks/battle/main/battleCombatActions/useBattleCombatActions";
import { usePhaseTransition } from "@/hooks/battle/death/phaseTransition/usePhaseTransition";
import { getNpcPhaseCount } from "@/data/npc";
import { useSigilo } from "@/hooks/battle/player/characters/drika/useSigilo";
import { useKartDomain } from "@/hooks/battle/player/characters/srGuaxinim/kartDomain/useKartDomain";
import { useBombKart } from "@/hooks/battle/player/characters/srGuaxinim/bombKart/useBombKart";
import { useLaricellAbilities } from "@/hooks/battle/player/characters/laricell/useLaricellAbilities";
import { useBattleSync } from "@/hooks/battle/sync/useSync";
import { useStatusDots } from "@/hooks/battle/effects/statusDots/useStatusDots";
import { useTrainingEffects } from "@/hooks/battle/effects/useTrainingEffects";
import { useSrGuaxinimBattle } from "@/hooks/battle/player/characters/srGuaxinim/battle/useSrGuaxinimBattle";
import { useEmatronClone } from "@/hooks/battle/player/characters/ematron/clone/useClone";
import { useEmatronGenkiDama } from "@/hooks/battle/player/characters/ematron/genkiDama/useGenkiDama";
import { useVastolordLaser } from "@/hooks/battle/player/characters/marshadow/vastolordLaser/useVastolordLaser";
import { useKamehameha } from "@/hooks/battle/player/characters/ematron/kamehameha/useKamehameha";
import { useVastolordRoar } from "@/hooks/battle/player/characters/marshadow/vastolordRoar/useVastolordRoar";
import { useGranReyCero } from "@/hooks/battle/player/characters/marshadow/granReyCero/useGranReyCero";
import { useNatsukiSpheres } from "@/hooks/battle/player/characters/natsuki/spheres/natsukiSpheres/useNatsukiSpheres";
import { useMuryokushoExpansion } from "@/hooks/battle/player/characters/natsuki/muryokushoExpansion/useMuryokushoExpansion";
import { useHakaiExpansion } from "@/hooks/battle/player/characters/ematron/hakaiExpansion/useHakaiExpansion";
import { useBabidiDomainExpansion } from "@/hooks/battle/player/characters/babidi/domainExpansion/useBabidiDomainExpansion";
import { useMageSpells } from "@/hooks/battle/player/characters/mage/useMageSpells";
import { useYraSeals } from "@/hooks/battle/player/characters/yra/useYraSeals";
import { useMageElements } from "@/hooks/battle/player/characters/mage/useMageElements";
import { useYvelFallingWeapons } from "@/hooks/battle/player/characters/yvel/fallingWeapons/useYvelFallingWeapons";
import { useYvelThrowWeapon } from "@/hooks/battle/player/characters/yvel/throwWeapon/useYvelThrowWeapon";
import { useUnlimitedBladeWorks } from "@/hooks/battle/player/characters/yvel/useUnlimitedBladeWorks";
import { useMachineGamaLaser } from "@/hooks/battle/player/characters/babidi/machineGamaLaser/useMachineGamaLaser";
import { useBabidiBombDrop } from "@/hooks/battle/player/characters/babidi/bombDrop/useBombDrop";
import { useBabidiToxicForm } from "@/hooks/battle/player/characters/babidi/toxicForm/useToxicForm";
import {
  BabidiDomainConstants,
  BabidiToxicFormConstants,
} from "@/data/characters/babidi";
import { useAtomic } from "@/hooks/battle/player/characters/marshadow/atomic/useAtomic";
import { useMugetsuExpansion } from "@/hooks/battle/player/characters/marshadow/mugetsuExpansion/useMugetsuExpansion";
import { useBankai } from "@/hooks/battle/player/characters/marshadow/bankai/useBankai";
import { useDomainExpansionBurst } from "@/hooks/battle/utilities/domainExpansionBurst/useDomainExpansionBurst";
import { VASTOLORD_KILL_EXTEND_MS } from "@/hooks/battle/player/characters/marshadow/vastolordForm/useVastolordForm";
import { getAbilityDamageType } from "@/data/characters/abilities";
import {
  getDomainExpansion,
  getDomainExpansionForm,
} from "@/data/characters/domainExpansions";
import { getProjectileDestructionHpByKind } from "@/gameRules/npc/projectile/projectileHp";
import { gainAbilityCharge, gainSpecial } from "@/gameRules/battle/special";
import { applyCooldownReduction } from "@/gameRules/battle/cooldownReduction";
import { getWeaponEnchantment } from "@/gameRules/battle/equipment";
import type { Enchantment } from "@/data/equipment/enchantments";
import { KILLER_QUEEN_COOLDOWN_MS } from "@/data/characters/srGuaxinim/srGuaxinim";
import { STACK_EXPLOSION_COOLDOWN_MS } from "@/data/characters/laricell/laricell";
import { ALL_PREDICATES } from "@/gameRules/battle/playerStates";
import { YVEL_WEAPON_SWITCH_MANA_COST } from "@/gameRules/battle/mana";
import { SAMUEL_GRIMOIRE_STAMINA_COST } from "@/data/characters/samurion/stamina";
import {
  ABILITY_COOLDOWN_TICK_MS,
  useCooldownPauseTick,
} from "@/hooks/battle/utilities/useCooldowns";
import { runPetSkill } from "@/gameRules/battle/petSkill/petSkill";
import { usePetProgress } from "@/contexts/Progress/PetProgressContext";
import { getPetAffinityMultiplier } from "@/gameRules/pets/affinity";
import {
  ONE_THOUSAND_FIVE_HUNDRED_MS,
  ONE_THOUSAND_MS,
  TWO_THOUSAND_MS,
} from "@/data/ms";
import type { PetSkillVisual } from "@/hooks/battle/player/pets/petSkill/types";
import type { PetSkillVisualEvent } from "@/gameRules/battle/petSkill/types";
import type { BabidiTarget } from "@/utils/types/character/babidi";
import { useGutsSkills } from "@/hooks/battle/player/characters/samurion/guts/useGutsSkills";
import { useLaricellCooldown } from "@/hooks/battle/player/characters/laricell/useLaricellCooldown";
import { SAMUEL_GRIMOIRE_COOLDOWN_MS } from "@/data/characters/samurion/grimoire";
import { isWalkingOnGround } from "@/gameRules/battle/playerStates/isWalkingOnGround";
import { useEscanorDomain } from "@/hooks/battle/player/characters/samurion/useEscanorDomain";
import { isGutsState } from "@/gameRules/battle/characters/samurion/gutsSkills";
import type { BattleCombatProps } from "@/hooks/battle/main/battleCore/types";
import { clearGameInterval, setGameInterval } from "@/utils/gameTicker";
import { useEagerState } from "@/hooks/useEagerState";
import { useSamuelWeaponSkills } from "@/hooks/battle/player/characters/samurion/useWeaponSkills";
import { isSamuelWeaponSkillState } from "@/gameRules/battle/characters/samurion/weaponSkills";

export function useBattleCombat({
  setup,
  refs,
  npcType,
  isAlfa,
  training,
  obstacles,
  PLAYER_SIZE,
  lootActiveRef,
  onPlayerDeathRef,
  onNpcDeathRef,
  battleManaRef,
  isPausedRef,
  isMenuOpenRef,
  isMenuOpen,
  honoredOneActiveRef,
  honoredFleeRef,
  surviveLethalHitRef,
  honoredSequence,
  honoredRegenActive,
  babidiPassiveDebuff = false,
  babidiPassiveActive = false,
  vastolordMultiplierRef,
  bankaiActiveRef,
  berserkerMultiplierRef,
  vastolordActive,
  transformationFrame,
  extendVastolordRef,
  cursedEnergyEnabled,
  onKokusenRef,
  onBlackFlashRef,
  onDivergentFistConsumedRef,
  triggerBlink,
  divergentFistActive,
  divergentFistRef,
  setDivergentFistActive,
  coop,
}: BattleCombatProps) {
  const {
    battle,
    npc,
    targeting,
    isGrabbedRef,
    grabFlipped,
    grabFlippedRef,
    isThrown,
    setIsThrown,
    grabbedTimerRef,
    setIsGrabbed,
    killCounter,
    resetBattleNavbarRef,
    saveDataRef,
    npcRootedUntilRef,
    rootedSummonsUntilRef,
    barrierRef,
    npcBlindRef,
    npcMindRef,
    laricellVampireActive,
    setLaricellVampireActive,
    setModeRef,
    closeInventoryRef,
    closeNavbarRef,
    player,
    setPlayer,
    playSound,
    attack,
    startAbility,
    difficulty,
    playerClass,
    setPlayerState,
    lastBlockPressRef,
    alfaIntroActive,
    progress,
    playerLevel,
    getEquippedInfo,
    npcData,
    npcLevel,
    npcStats,
    npcPhaseRef,
    setNpcPhase,
    isPhaseTransitioning,
    isDragging,
    setIsPhaseTransitioning,
    summons,
    setSummons,
    clearSummons,
    updateNpcPosition,
    summonsBleedUntilRef,
    allies,
    setAllies,
    summonAlly,
    clearAllies,
    beginCoffinSequence,
    petSkillDef,
    petLevel,
    petStars,
    giveSummonRewards,
    incrementBlockCounter,
    incrementDamageTaken,
    incrementDodgeCounter,
    incrementDamageDealt,
    machineGamaShieldRef,
    machineGamaBreakRef,
    machineGamaHitRef,
    executePetSkillRef,
    srGuaxinimOraMultiplierRef,
    cancelSpecialIntroRef,
    fishingNet,
    setFishingNet,
    fishingNetRef,
    fishingNetTimerRef,
    fishingNetPushTimerRef,
    fishingNetRemaining,
    setFishingNetRemaining,
    fishingNetReadyAtRef,
    addVastolordLaserChargeRef,
    dragBattleRef,
    playerProjectileRef,
    projectileHpRef,
    battleTenacityRef,
    freezeActionsUntilRef,
    forcePunchRef,
    honoredFallRef,
    genkiDamaRiseStartRef,
    genkiDamaRiseStartYRef,
    ematronComboMultiplierRef,
    ematronComboActiveRef,
    ematronComboAirActiveRef,
    ematronComboStepIndexRef,
    basicComboActiveRef,
    basicComboStepIndexRef,
    setTimeScale,
    resetTimeScale,
    timeScaleRef,
    yvelWeapon,
    switchWeapon,
    samuelWeapon,
    samuelSummoning,
    cycleSamuelWeapon,
    equipYvelWeapon,
    dropYvelWeapon,
    babidiShield,
  } = useBattleCore({
    setup,
    refs,
    npcType,
    isAlfa,
    training,
    obstacles,
    PLAYER_SIZE,
    lootActiveRef,
    onPlayerDeathRef,
    onNpcDeathRef,
    battleManaRef,
    isPausedRef,
    isMenuOpenRef,
    isMenuOpen,
    honoredOneActiveRef,
    honoredFleeRef,
    surviveLethalHitRef,
    honoredSequence,
    honoredRegenActive,
    babidiPassiveDebuff,
    babidiPassiveActive,
    vastolordMultiplierRef,
    bankaiActiveRef,
    berserkerMultiplierRef,
    vastolordActive,
    transformationFrame,
    extendVastolordRef,
    cursedEnergyEnabled,
    onKokusenRef,
    onBlackFlashRef,
    onDivergentFistConsumedRef,
    triggerBlink,
    divergentFistActive,
    divergentFistRef,
    setDivergentFistActive,
    coop,
  });

  const {
    arm: drikaArm,
    sigiloPhase,
    sigiloOpen,
    pentagramVisible,
    selectedArmIcon,
    openSigilo,
    closeSigilo,
    selectArm: selectDrikaArmRaw,
  } = useSigilo({
    character: player.character,
    playerHP: battle.playerHP,
    setPlayerHP: battle.setPlayerHP,
  });

  // Vida dos projéteis destrutíveis = 1/3 do dano que causariam no jogador.
  // Uma vida por natureza: o projétil lê a própria no `setProjectile`.
  projectileHpRef.current = getProjectileDestructionHpByKind({
    npcDamage: npcStats.damage,
    playerClass,
    totalArmor: battle.totalArmor,
    npcType,
    playerCharacter: player.character,
  });

  // Usar habilidade ativa rende +5 cargas da Expansão de Domínio. Os hooks
  // chamam de dentro do press (depois dos guards), para não farmar carga
  // apertando botão em estado inválido. `times` cobre habilidades que contam
  // como mais de um uso — a esfera roxa é a fusão de duas (2× = +10).
  const onAbilityUsed = useCallback(
    (times: number = 1) => {
      battle.setDelicia((d) =>
        gainAbilityCharge(d, battle.hitsToSpecial, times),
      );
    },
    [battle],
  );

  /**
   * Habilidade utilitária usada (sem dano, uso contínuo — o teleporte da
   * Instância do ematron): rende só +1 de carga da Expansão, a mesma regra do
   * blink do natsuki (`gainSpecial`).
   */
  const onUtilityAbilityUsed = useCallback(() => {
    battle.setDelicia((d) => gainSpecial(d, battle.hitsToSpecial));
  }, [battle]);

  /**
   * Grimório do Samuel: a stamina só sai se a troca acontecer. O inverso do
   * Yvel (que cobra antes) porque a stamina regenera rápido e é gasta o tempo
   * todo — cobrar uma invocação que o hitstop recusou seria punição invisível.
   */
  const berserkerActive = battle.berserker.active;
  /** Confusão do domínio do modo Guts sobre os summons inimigos. */
  const summonsConfusedUntilRef = useRef(0);
  /** Domínio do samurion em cena: trocar de arma o deixaria sem dono. */
  const samuelDomainActiveRef = useRef(false);
  const {
    arm: armGrimoire,
    isReady: isGrimoireReady,
    remaining: grimoireRemaining,
  } = useLaricellCooldown({
    isPausedRef,
    cooldownReduction: battle.char.stats.cooldownReduction,
  });
  const handleGrimoire = useCallback(() => {
    if (!isGrimoireReady()) return;
    // A armadura é da espada: trocar de arma com ela fechada deixaria o
    // dano guardado sem dono.
    if (berserkerActive || samuelDomainActiveRef.current) return;
    if (isGutsState(player.state) || isSamuelWeaponSkillState(player.state)) {
      return;
    }
    const mana = battleManaRef.current;
    if (mana && mana.playerMana < SAMUEL_GRIMOIRE_STAMINA_COST) return;
    if (!cycleSamuelWeapon()) return;
    armGrimoire(SAMUEL_GRIMOIRE_COOLDOWN_MS);
    mana?.consumeMana(SAMUEL_GRIMOIRE_STAMINA_COST);
    onAbilityUsed();
  }, [
    armGrimoire,
    battleManaRef,
    berserkerActive,
    cycleSamuelWeapon,
    isGrimoireReady,
    onAbilityUsed,
    player.state,
  ]);

  const handleSigiloSelect = useCallback(
    (arm: string) => {
      if (!selectDrikaArmRaw(arm)) return;
      onAbilityUsed();
    },
    [selectDrikaArmRaw, onAbilityUsed],
  );

  // O projétil especial dispara o golpe do player quando funde. As entidades
  // nascem antes de `usePlayerBattleActions` existir, então o alvo vai por ref.
  const onFireRef = useRef<() => void>(() => {});

  const {
    playerProjectile,
    fishingNetPress,
    fishingNetMissiles,
    rootDurationMs,
  } = useBattleEntities({
    battle,
    refs,
    npc,
    player,
    playerClass,
    npcType,
    npcLevel,
    difficulty,
    isAlfa,
    summons,
    setSummons,
    allies,
    setAllies,
    isPausedRef,
    lootActiveRef,
    honoredFleeRef,
    npcBlindRef,
    summonsConfusedUntilRef,
    npcRootedUntilRef,
    rootedSummonsUntilRef,
    PLAYER_SIZE,
    timeScaleRef,
    setTimeScale,
    playerProjectileRef,
    onFireRef,
    vastolordActive,
    extendVastolordRef,
    addVastolordLaserChargeRef,
    battleManaRef,
    startAbility,
    onAbilityUsed,
    fishingNet,
    fishingNetRef,
    fishingNetTimerRef,
    fishingNetPushTimerRef,
    fishingNetReadyAtRef,
    setFishingNet,
    setFishingNetRemaining,
  });

  // Babidi: o básico é um projétil de energia. O press dispara via `fireRef`
  // (preenchido pelo hook de ataque do babidi, mais abaixo) e a colisão resolve
  // o dano via `onHitRef` (preenchido pelo usePlayerBattleActions com
  // playerHit/damageSummon).
  const babidiFireRef = useRef<
    ((player: Player, targets: BabidiTarget[]) => boolean) | null
  >(null);

  // Yra: o básico é uma lâmina de água, disparada pelo `useYraSeals`. O dano da
  // colisão é o mesmo básico de projétil do babidi (`babidiOnHitRef`).
  const yraFireRef = useRef<(() => boolean) | null>(null);

  const babidiOnHitRef = useRef<((target: BabidiTarget) => void) | null>(null);
  const babidiMissileFireRef = useRef<
    ((player: { x: number; y: number }) => boolean) | null
  >(null);
  const babidiMissileFireBurstRef = useRef<
    | ((
        origin: { x: number; y: number },
        count: number,
        spacing: number,
      ) => void)
    | null
  >(null);
  const babidiMissileOnHitRef = useRef<((target: BabidiTarget) => void) | null>(
    null,
  );

  const {
    comboCount,
    comboRank,
    comboProgress: comboProgressValue,
    nextRank,
    registerHit,
    resetCombo,
    handleCursedEnergyConversion,
    handleBlink,
    handleActivateDivergentFist,
    handlePlayerHit,
    handleSpecialHit,
    handleExtraPunch,
    hitTargetList,
    charge,
  } = useBattleCombatActions({
    isPausedRef,
    battle,
    refs,
    npc,
    player,
    setPlayer,
    playerClass,
    npcClass: npcData.class,
    npcLevel,
    progress,
    weapon: yvelWeapon,
    summons,
    setSummons,
    giveSummonRewards,
    setPlayerState,
    ematronComboMultiplierRef,
    ematronComboActiveRef,
    ematronComboAirActiveRef,
    ematronComboStepIndexRef,
    basicComboActiveRef,
    basicComboStepIndexRef,
    forcePunchRef,
    babidiFireRef,
    yraFireRef,
    babidiOnHitRef,
    babidiMissileFireRef,
    babidiMissileOnHitRef,
    cursedEnergyEnabled,
    battleManaRef,
    honoredOneActiveRef,
    playSound,
    triggerBlink,
    divergentFistActive,
    divergentFistRef,
    setDivergentFistActive,
    incrementBlockCounter,
    incrementDamageTaken,
    incrementDodgeCounter,
    incrementDamageDealt,
    babidiShield,
  });

  // O projétil especial (esfera do natsuki) dispara o golpe do player ao fundir.
  onFireRef.current = handleSpecialHit;

  const { getPetAffinity } = usePetProgress();
  const equippedPetInfo = getEquippedInfo(player.character, "pet");
  const petAffinityMultiplier = getPetAffinityMultiplier(
    equippedPetInfo ? getPetAffinity(equippedPetInfo.id).value : 0,
  );

  // Visual da habilidade do pet: a regra só emite o evento, a cena desenha.
  // O timer limpa o estado sozinho e é cancelado no unmount (nada de sprite
  // fantasma atravessando para a próxima batalha).
  const [petSkillVisual, setPetSkillVisual] = useState<PetSkillVisual | null>(
    null,
  );
  const petVisualTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const petVisualNonceRef = useRef(0);

  const showPetSkillVisual = useCallback((event: PetSkillVisualEvent) => {
    petVisualNonceRef.current += 1;
    setPetSkillVisual({ ...event, nonce: petVisualNonceRef.current });
    if (petVisualTimerRef.current) clearTimeout(petVisualTimerRef.current);
    const duration =
      event.kind === "cat"
        ? ONE_THOUSAND_MS
        : event.kind === "tornado"
          ? TWO_THOUSAND_MS
          : ONE_THOUSAND_FIVE_HUNDRED_MS;
    petVisualTimerRef.current = setTimeout(() => {
      setPetSkillVisual(null);
      petVisualTimerRef.current = null;
    }, duration);
  }, []);

  useEffect(() => {
    return () => {
      if (petVisualTimerRef.current) clearTimeout(petVisualTimerRef.current);
    };
  }, []);

  executePetSkillRef.current = (raparigaCatId) => {
    if (!petSkillDef || battle.isEnding.current) return;
    runPetSkill(petSkillDef, {
      raparigaCatId,
      petLevel,
      petStars,
      affinityMultiplier: petAffinityMultiplier,
      playerLevel,
      groundY: player.groundY,
      beginCoffinSequence,
      npcType,
      playerX: player.x,
      playerY: player.y,
      battle,
      spawnDamageRef: refs.spawnDamageRef,
      npc,
      summonAlly,
      triggerJumpAttack: battle.triggerJumpAttack,
      triggerTeleportBite: battle.triggerTeleportBite,
      triggerPetInvoke: battle.triggerPetInvoke,
      applyNpcBleed: battle.applyNpcBleed,
      summons,
      setSummons,
      summonsBleedUntilRef,
      npcRootedUntilRef,
      rootedSummonsUntilRef,
      rootDurationMs,
      playSound,
      npcEnchantUntilRef,
      npcStaggerRef: refs.npcStaggerRef,
      npcPetBlindRef: battle.npcPetBlindRef,
      summonsPetBlindRef: battle.summonsPetBlindRef,
      onVisual: showPetSkillVisual,
    });
  };

  const weaponInfo = getEquippedInfo(player.character, "weapon");
  const weaponEnchantment = weaponInfo
    ? getWeaponEnchantment(weaponInfo.id)
    : null;
  const weaponEnchantmentRef = useLatestRef(weaponEnchantment);

  /** Fim de cada status aplicado pelo encantamento da arma no NPC. */
  const npcEnchantUntilRef = useRef<Record<Enchantment, number>>({
    burn: 0,
    freeze: 0,
    poison: 0,
    bleed: 0,
  });

  const {
    handleAbilityAreaHit,
    handleGenkiDamaExplode,
    handleAtomicBoom,
    handleDomainBurst,
    specialDamageRatio,
  } = useBattleDamage({
    battle,
    registerHit,
    refs,
    npc,
    player,
    playerClass,
    progress,
    summons,
    setSummons,
    giveSummonRewards,
    battleManaRef,
    cursedEnergyEnabled,
    vastolordActive,
    extendVastolordRef,
    weaponEnchantmentRef,
    npcEnchantUntilRef,
  });

  dragBattleRef.current = battle;

  /**
   * Roll de veneno do Modo Tóxico, preenchido depois que o hook da forma é
   * criado (ele precisa do `onAbilityUsed`, declarado mais abaixo). Os
   * projéteis do básico chamam pelo ref para não depender da ordem dos hooks.
   */
  const babidiToxicHitRef = useRef<() => void>(() => {});

  const babidiEnergy = useBabidiEnergyAttack({
    PLAYER_SIZE,
    timeRef: refs.timeRef,
    npc: { x: npc.x, y: npc.y },
    npcClass: npcData.class,
    summons,
    onProjectileHit: (target) => {
      babidiOnHitRef.current?.(target);
      if (target.id === "main") babidiToxicHitRef.current();
    },
  });
  babidiFireRef.current = babidiEnergy.fire;

  const babidiMissile = useBabidiMissile({
    PLAYER_SIZE,
    npcType,
    npcPhase: battle.npcPhase ?? 1,
    isAlfa,
    timeRef: refs.timeRef,
    npc: { x: npc.x, y: npc.y },
    summons,
    onProjectileHit: (target) => {
      babidiMissileOnHitRef.current?.(target);
      if (target.id === "main") babidiToxicHitRef.current();
    },
  });
  babidiMissileFireRef.current = (player) => babidiMissile.fire(player);
  babidiMissileFireBurstRef.current = babidiMissile.fireBurst;

  const {
    oraPress,
    oraRelease,
    extraPunches,
    extraPunchSprite,
    killerQueen,
    bombTargets,
    killerQueenSprite,
    bombSprite,
    explosionSprite,
  } = useSrGuaxinimBattle({
    player,
    setPlayer,
    npc,
    summons,
    onPunchHit: handleExtraPunch,
    onAreaDamage: (explosions, allEnemies) => {
      for (const enemy of allEnemies) {
        const count = explosions.filter(
          (c) => Math.hypot(enemy.x - c.x, enemy.y - c.y) <= 200,
        ).length;
        if (count > 0) {
          // `true` = bypassCharge: a explosão é a cauda do special que já
          // consumiu a delícia, então cobra-la aqui matava todo o dano de área.
          hitTargetList(
            [{ id: enemy.id, x: enemy.x, y: enemy.y }],
            count,
            true,
            true,
          );
        }
      }
    },
    srGuaxinimOraMultiplierRef,
    onBombProjectiles: (strikes) => {
      npc.strikeProjectiles(strikes);
    },
  });

  const npcMaxHpRef = useLatestRef(battle.npcMaxHp);
  const setNpcHPRef = useLatestRef(battle.setNpcHP);
  const isEndingRef = useLatestRef(battle.isEnding);

  useStatusDots({
    honoredRegenActive,
    battleManaRef,
    isEndingRef,
    isPausedRef,
    summonsBleedUntilRef,
    setSummons,
    summons,
    setNpcHP: battle.setNpcHP,
    npcX: npc.x,
    npcY: npc.y,
    spawnDamageRef: refs.spawnDamageRef,
    npcEnchantUntilRef,
  });

  usePhaseTransition({
    npcPhase: battle.npcPhase,
    player,
    setPlayer,
    npc,
    clearSummons,
    clearAllies,
    setIsPhaseTransitioning,
    disabled: npcType === "trueVandinha",
  });

  useBattleSync({
    battle,
    npcAiHpRef: targeting.npcAiHpRef,
    npcAiMaxHpRef: targeting.npcAiMaxHpRef,
    npc,
    updateNpcPosition,
    npcType,
    npcMaxHpRef,
    setNpcHPRef,
    isEndingRef,
    isPausedRef,
    resetBattleNavbarRef,
    setNpcPhase,
    setModeRef,
    closeInventoryRef,
    closeNavbarRef,
    refs,
    charge,
    player,
    halfHealReduction: battle.halfHealReduction,
    battleNpcRangedHit: battle.npcRangedHit,
    battleNpcMeleeHit: battle.npcMeleeHit,
    battleNpcBurstHit: battle.npcBurstHit,
    battleNpcThrowHit: battle.npcThrowHit,
  });

  useThrowAnimation({ setPlayer, setIsThrown, isMenuRef: isMenuOpenRef });

  const {
    specialIntroActive,
    specialIntroCharacter,
    specialIntroAbility,
    specialIntroForm,
    startSpecialIntro,
    cancelSpecialIntro,
  } = useSpecialIntro({ setTimeScale, resetTimeScale, isMenuOpen });

  // O gatilho de O Abençoado (definido lá em cima) cancela a intro pendente.
  cancelSpecialIntroRef.current = cancelSpecialIntro;

  // Carregar energia vale para todos desde o nível 1 (#737). O SrGuaxinim fica
  // de fora porque segurar o ataque dele já é o ORA ORA.
  const canCharge =
    player.character !== "srGuaxinim" && !player.machineGamaControl;

  const battleLocked =
    isPausedRef.current ||
    honoredSequence ||
    isPhaseTransitioning ||
    isThrown ||
    alfaIntroActive ||
    isDragging;

  // Sob o Machine Gama as habilidades do Babidi ficam travadas; o ataque não.
  const baseControlsDisabled = battleLocked || !!player.machineGamaControl;

  const controlsDisabled = baseControlsDisabled || babidiPassiveDebuff;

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

    // `startSpecialIntro` devolve false só quando já existe um intro em
    // andamento (nesse caso o onActivate nunca roda): o cooldown não arma,
    // senão a habilidade sumiria junto com o cooldown pago.
    // A Killer Queen tem fundo próprio em `habilities/bitesTheDust/`; sem a
    // pasta o intro procura um `specialBackground.webp` que não existe.
    const introAbility =
      player.character === "srGuaxinim" ? "bitesTheDust" : undefined;
    const started = startSpecialIntro(
      player.character,
      activate,
      introAbility,
    );
    if (!started) return;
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
  }, [freezeActionsUntilRef, isGrabbedRef, grabFlippedRef, player.character, activateSrGuaxinimKillerQueen, activateLaricellExplosion, startSpecialIntro, battle, setActiveAbilityRemaining]);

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

  // Ataque do Machine Gama: rajada que sai da cabeça dele, sem portal (#705).
  const machineGamaAttackReadyAtRef = useRef(0);
  const fireMachineGama = () => {
    const now = Date.now();
    if (now < machineGamaAttackReadyAtRef.current) return;
    machineGamaAttackReadyAtRef.current =
      now + BabidiDomainConstants.ATTACK_COOLDOWN_MS;
    babidiMissileFireBurstRef.current?.(
      getMachineGamaHead(player, PLAYER_SIZE),
      BabidiDomainConstants.ATTACK_MISSILES,
      BabidiDomainConstants.ATTACK_MISSILE_SPACING,
    );
  };

  useBattleControls({
    // O debuff da passiva do babidi desabilita habilidades, mas NÃO o ataque básico.
    disabled: battleLocked,
    attack: () => {
      if (freezeActionsUntilRef.current > Date.now()) return;
      if (isGrabbedRef.current && grabFlippedRef.current) return;
      if (isWalkingOnGround(player)) return;
      if (player.machineGamaControl) {
        fireMachineGama();
        return;
      }
      attack();
      oraPress();
    },
    blockStart: () => {
      if (player.machineGamaControl) return;
      if (freezeActionsUntilRef.current > Date.now()) return;
      if (player.state !== "blocked") {
        lastBlockPressRef.current = Date.now();
      }
      setPlayer((p) => {
        if (p.state === "jump" || p.state === "blockAttack") return p;
        return { ...p, state: "blocked" };
      });
    },
    blockEnd: () =>
      setPlayer((p) => {
        if (p.state !== "blocked") return p;
        return { ...p, state: "idle" };
      }),
    handlePlayerHit: () => {
      if (freezeActionsUntilRef.current > Date.now()) return;
      if (isWalkingOnGround(player)) return;
      // O ataque do Machine Gama é só a rajada de `attack`: seguir daqui
      // soltaria junto o básico do Babidi, com o míssil saindo do portal.
      if (player.machineGamaControl) return;
      handlePlayerHit();
    },
    playerState: player.state,
    onChargePress: canCharge
      ? () => {
          if (freezeActionsUntilRef.current > Date.now()) return;
          charge.startCharge();
        }
      : undefined,
    onChargeRelease: canCharge
      ? () => charge.cancelCharge()
      : undefined,
    onChargeCancel: canCharge
      ? () => charge.cancelCharge()
      : undefined,
    onComboRelease: oraRelease,
  });

  useTrainingEffects({
    training,
    npcMaxHp: battle.npcMaxHp,
    setNpcHP: battle.setNpcHP,
    isPausedRef,
  });

  useEffect(() => {
    battleTenacityRef.current = battle.tenacityReduction;
  }, [battle.tenacityReduction, battleTenacityRef]);

  const cloneDisabledRef = useLatestRef(controlsDisabled);

  const bombKart = useBombKart({
    player,
    npc,
    summons,
    isPausedRef,
    cooldownReduction: battle.char.stats.cooldownReduction,
    playSound,
    onUsed: onAbilityUsed,
    freezeActionsUntilRef,
    disabledRef: cloneDisabledRef,
    battleEndedRef: battle.isEnding,
    areaHit: handleAbilityAreaHit,
  });

  // Expansão de Domínio do srGuaxinim: carrinhos-bomba dos dois lados.
  const kartDomain = useKartDomain({
    player,
    npc,
    isPausedRef,
    freezeActionsUntilRef,
    disabledRef: cloneDisabledRef,
    battleEndedRef: battle.isEnding,
    areaHit: handleAbilityAreaHit,
    charges: battle.delicia,
    chargesMax: battle.hitsToSpecial,
    setDelicia: battle.setDelicia,
    playSound,
  });

  const laricell = useLaricellAbilities({
    player,
    setPlayer,
    npc,
    isPausedRef,
    cooldownReduction: battle.char.stats.cooldownReduction,
    playSound,
    onUsed: onAbilityUsed,
    freezeActionsUntilRef,
    disabledRef: cloneDisabledRef,
    battleEndedRef: battle.isEnding,
    barrierRef,
    npcBlindRef,
    vampireActive: laricellVampireActive,
    setVampireActive: setLaricellVampireActive,
    areaHit: handleAbilityAreaHit,
  });

  const {
    cloneVisual: ematronClone,
    press: clonePress,
    release: cloneRelease,
    canUse: cloneUsable,
  } = useEmatronClone({
    player,
    setPlayer,
    battleManaRef,
    obstacles,
    freezeActionsUntilRef,
    setTimeScale,
    resetTimeScale,
    playSound,
    onUsed: onUtilityAbilityUsed,
    isPausedRef,
    disabledRef: cloneDisabledRef,
    battleEndedRef: battle.isEnding,
  });

  const handleGenkiDamaExplodeRef = useLatestRef(handleGenkiDamaExplode);

  const {
    genkiDamaVisual,
    press: genkiDamaPress,
    release: genkiDamaRelease,
    canUse: genkiDamaUsable,
  } = useEmatronGenkiDama({
    player,
    setPlayer,
    battleManaRef,
    freezeActionsUntilRef,
    honoredFallRef,
    genkiDamaRiseStartRef,
    genkiDamaRiseStartYRef,
    npc,
    onExplode: (x, y, radius, multiplier) =>
      handleGenkiDamaExplodeRef.current(x, y, radius, multiplier),
    playSound,
    onUsed: onAbilityUsed,
    isPausedRef,
    disabledRef: cloneDisabledRef,
    battleEndedRef: battle.isEnding,
  });

  const {
    beam: vastolordLaser,
    press: vastolordLaserPress,
    usable: vastolordLaserUsable,
    stacks: vastolordLaserStacks,
    addCharge: addVastolordLaserCharge,
  } = useVastolordLaser({
    player,
    setPlayer,
    PLAYER_SIZE,
    vastolordActive,
    char: battle.char,
    playerClass,
    npc,
    summons,
    setSummons,
    setNpcHP: battle.setNpcHP,
    npcArmor: battle.npcArmor,
    vampirism: battle.vampirism,
    playerMaxHp: battle.playerMaxHp,
    setPlayerHP: battle.setPlayerHP,
    giveSummonRewards,
    spawnDamageNumber: battle.spawnDamageNumber,
    registerHitRef: refs.registerHitRef,
    freezeActionsUntilRef,
    isPausedRef,
    isMenuOpenRef,
    battleEndedRef: battle.isEnding,
    disabledRef: cloneDisabledRef,
    startSpecialIntro,
    playSound,
    onUsed: onAbilityUsed,
  });

  addVastolordLaserChargeRef.current = addVastolordLaserCharge;

  const {
    effect: kamehameha,
    press: kamehamehaPress,
    usable: kamehamehaUsable,
  } = useKamehameha({
    player,
    setPlayer,
    PLAYER_SIZE,
    char: battle.char,
    playerClass,
    npc,
    summons,
    setSummons,
    setNpcHP: battle.setNpcHP,
    npcArmor: battle.npcArmor,
    vampirism: battle.vampirism,
    playerMaxHp: battle.playerMaxHp,
    setPlayerHP: battle.setPlayerHP,
    giveSummonRewards,
    spawnDamageNumber: battle.spawnDamageNumber,
    registerHitRef: refs.registerHitRef,
    freezeActionsUntilRef,
    isPausedRef,
    isMenuOpenRef,
    battleEndedRef: battle.isEnding,
    disabledRef: cloneDisabledRef,
    playSound,
    onUsed: onAbilityUsed,
  });

  // Grito da transformação: empurra os inimigos próximos para longe enquanto o
  // Vastolord está nos quadros de grito (screamOne/Two/Three).
  useVastolordRoar({
    transformationFrame,
    playerX: player.x,
    npc,
    setSummons,
  });

  // "I Am Atomic" do marshadow -------------------------------------------------
  // Proporção especial/básico: a explosão deve causar "2x o dano de especial".
  // O playerHit aplica o multiplicador sobre o dano básico (full pipeline:
  // crítico/armadura/elemento), então fatorá-lo pela proporção produz o dano
  // equivalente ao de um especial (sem consumir delícia/cooldown). A mesma
  // proporção alimenta a Expansão de Domínio (burst) dos demais personagens.
  const handleAtomicBoomRef = useLatestRef(handleAtomicBoom);
  const marshadowCutInTriggerLatest = useLatestRef(
    battle.marshadowCutInTrigger,
  );

  const {
    halo: atomicHalo,
    explosion: atomicExplosion,
    cuts: atomicCuts,
    flash: atomicFlash,
    press: atomicPress,
    usable: atomicUsable,
    remaining: atomicRemaining,
  } = useAtomic({
    player,
    setPlayer,
    npc,
    npcType,
    npcMaxHp: battle.npcMaxHp,
    npcHp: battle.npcHP,
    summons,
    projectiles: npc.projectiles,
    startSpecialIntro,
    onBoom: handleAtomicBoomRef.current,
    onNpcCutInRef: marshadowCutInTriggerLatest,
    freezeActionsUntilRef,
    isPausedRef,
    battleEndedRef: battle.isEnding,
    disabledRef: cloneDisabledRef,
    playSound,
    onUsed: onAbilityUsed,
    cooldownReduction: battle.char.stats.cooldownReduction,
    energy: battle.energy,
    spendEnergy: battle.spendEnergy,
  });

  // Bankai do marshadow (#424) -------------------------------------------------
  // Só o relógio mora no hook; o 1.5x entra pelo `vastolordMultiplierRef`.
  const bankai = useBankai({
    player,
    freezeActionsUntilRef,
    isPausedRef,
    battleEndedRef: battle.isEnding,
    disabledRef: cloneDisabledRef,
    vastolordActive,
    bankaiActiveRef,
    onUsed: onAbilityUsed,
    cooldownReduction: battle.char.stats.cooldownReduction,
  });

  // Expansão de Domínio do marshadow -------------------------------------------
  // Causa 100% da vida máxima de tudo que o mugetsuEffect toca. A vitória só é
  // disparada quando a varredura chega na outra ponta do mapa — por isso o
  // isEnding fica setado pelo hook durante a varredura (bloqueando o lifecycle)
  // e o desfecho é resolvido aqui no fim. Num boss de duas fases, matar a fase
  // 1 não encerra a luta: a fase 2 começa e a batalha continua.
  const handleDomainExpansionKill = useCallback(() => {
    if (vastolordActive) {
      extendVastolordRef.current(VASTOLORD_KILL_EXTEND_MS);
      addVastolordLaserChargeRef.current();
    }

    if (battle.npcPhase < getNpcPhaseCount(npcType, npcData.class)) {
      // Destrava o lifecycle (o hook setou o isEnding no início da varredura) e
      // avança para a fase 2, reposicionando os personagens no `usePhaseTransition`.
      // Atualiza TAMBÉM o npcPhase do sistema de batalha (fonte de verdade da
      // fase) e o ref correspondente — caso contrário `battle.npcPhase` segue 1
      // e a próxima varredura (fase 2) é tratada como fase 1, resetando o boss
      // com vida cheia em vez de encerrar a batalha.
      battle.isEnding.current = false;
      const nextPhase = battle.npcPhase + 1;
      battle.setNpcPhase(nextPhase);
      npcPhaseRef.current = nextPhase;
      battle.setNpcHP(battle.npcMaxHp);
      npc.updateNpc({ hidden: false });
      return;
    }

    onNpcDeathRef.current();
  }, [
    addVastolordLaserChargeRef,
    battle,
    extendVastolordRef,
    npc,
    npcData.class,
    npcPhaseRef,
    npcType,
    onNpcDeathRef,
    vastolordActive,
  ]);

  const {
    mugetsuSweep,
    domainExpansionActive,
    shattering: domainExpansionShattering,
    mugetsuBlink,
    disintegrating,
    press: mugetsuPress,
    usable: mugetsuUsable,
  } = useMugetsuExpansion({
    player,
    setPlayer,
    npc,
    mainNpcType: npcType,
    mainNpcPhase: battle.npcPhase,
    mainNpcIsBoss: npcData.class === "boss",
    mainNpcClass: npcData.class,
    isAlfa,
    summons,
    setSummons,
    vampirism: battle.vampirism,
    playerMaxHp: battle.playerMaxHp,
    setPlayerHP: battle.setPlayerHP,
    projectiles: npc.projectiles,
    setProjectiles: npc.setProjectiles,
    setNpcHP: battle.setNpcHP,
    npcHP: battle.npcHP,
    npcMaxHp: battle.npcMaxHp,
    giveSummonRewards,
    spawnDamageNumber: battle.spawnDamageNumber,
    registerHitRef: refs.registerHitRef,
    freezeActionsUntilRef,
    timeRef: refs.timeRef,
    isPausedRef,
    isMenuOpen,
    battleEndedRef: battle.isEnding,
    disabledRef: cloneDisabledRef,
    startSpecialIntro,
    onNpcKilled: handleDomainExpansionKill,
    playSound,
    charges: battle.delicia,
    chargesMax: battle.hitsToSpecial,
    setDelicia: battle.setDelicia,
  });

  // Expansão de Domínio (burst) dos demais 11 personagens ---------------------
  // O uso consome as 40 cargas e causa dano especial em TODOS os inimigos da
  // arena de uma vez. Sem cutin de intro de propósito: a arte em
  // `habilities/<skill>/background.webp` só existe para o marshadow.
  // Na Forma Vastolord o marshadow troca o Mugetsu pelo domínio da forma
  // (#498), que roda pelo burst com fatores próprios.
  const domainConfig = getDomainExpansion(
    player.character,
    getDomainExpansionForm(vastolordActive, samuelWeapon),
  );
  const {
    active: domainBurstActive,
    press: domainBurstPress,
    usable: domainBurstUsable,
  } = useDomainExpansionBurst({
    player,
    character: player.character,
    charges: battle.delicia,
    chargesMax: battle.hitsToSpecial,
    setDelicia: battle.setDelicia,
    freezeActionsUntilRef,
    isPausedRef,
    isMenuOpen,
    battleEndedRef: battle.isEnding,
    disabledRef: cloneDisabledRef,
    onBurst: () =>
      handleDomainBurst(
        domainConfig.burstMainMultiplier,
        domainConfig.burstSummonMultiplier,
      ),
    playSound,
  });

  const mageElements = useMageElements(battle.isEnding);
  const mageSpells = useMageSpells({
    elements: mageElements.elements,
    player,
    setPlayer,
    npc,
    npcType,
    npcClass: npcData.class,
    summons,
    setSummons,
    battle,
    battleManaRef,
    cooldownReduction: battle.char.stats.cooldownReduction,
    canCaptureSoul: !training && !coop?.pvp,
    summonAlly,
    isPausedRef,
    freezeActionsUntilRef,
    disabledRef: cloneDisabledRef,
    battleEndedRef: battle.isEnding,
    barrierRef,
    npcBlindRef,
    npcMindRef,
    timeRef: refs.timeRef,
    npcRootedUntilRef,
    rootedSummonsUntilRef,
    npcStaggerRef: refs.npcStaggerRef,
    npcEnchantUntilRef,
    areaHit: handleAbilityAreaHit,
    playSound,
    onUsed: onAbilityUsed,
  });

  const yraSeals = useYraSeals({
    onBasicHit: (target) => babidiOnHitRef.current?.(target),
    player,
    setPlayer,
    npc,
    npcHP: battle.npcHP,
    playerHP: battle.playerHP,
    playerMaxHp: battle.playerMaxHp,
    setPlayerHP: battle.setPlayerHP,
    spawnDamageNumber: battle.spawnDamageNumber,
    summons,
    setSummons,
    allies,
    setAllies,
    pet: battle.pet,
    setPet: battle.setPet,
    obstacles,
    battleManaRef,
    cooldownReduction: battle.char.stats.cooldownReduction,
    isPausedRef,
    freezeActionsUntilRef,
    disabledRef: cloneDisabledRef,
    battleEndedRef: battle.isEnding,
    timeRef: refs.timeRef,
    npcRootedUntilRef,
    rootedSummonsUntilRef,
    npcStaggerRef: refs.npcStaggerRef,
    areaHit: handleAbilityAreaHit,
    playSound,
    onUsed: onAbilityUsed,
  });

  yraFireRef.current = yraSeals.fireBasic;

  // Habilidades do samurion com a espada do Guts -------------------------------
  const gutsSkills = useGutsSkills({
    enabled: samuelWeapon === "gutsSword" && !samuelSummoning,
    player,
    setPlayer,
    npc,
    npcHP: battle.npcHP,
    summons,
    setSummons,
    obstacles,
    battleManaRef,
    cooldownReduction: battle.char.stats.cooldownReduction,
    freezeActionsUntilRef,
    isPausedRef,
    disabledRef: cloneDisabledRef,
    battleEndedRef: battle.isEnding,
    areaHit: handleAbilityAreaHit,
    charges: battle.delicia,
    chargesMax: battle.hitsToSpecial,
    setDelicia: battle.setDelicia,
    npcMindRef,
    summonsConfusedUntilRef,
    summonsBleedUntilRef,
    applyNpcBleed: battle.applyNpcBleed,
    activateBerserker: battle.berserker.activate,
    playSound,
    onUsed: onAbilityUsed,
  });

  // Habilidades do samurion com o machado do Escanor e o martelo da Diane ------
  const samuelWeaponSkills = useSamuelWeaponSkills({
    weapon: samuelSummoning ? null : (samuelWeapon ?? null),
    player,
    setPlayer,
    npc,
    npcHP: battle.npcHP,
    summons,
    setSummons,
    battleManaRef,
    cooldownReduction: battle.char.stats.cooldownReduction,
    freezeActionsUntilRef,
    isPausedRef,
    disabledRef: cloneDisabledRef,
    battleEndedRef: battle.isEnding,
    areaHit: handleAbilityAreaHit,
    summonsBleedUntilRef,
    applyNpcBleed: battle.applyNpcBleed,
    timeRef: refs.timeRef,
    npcStaggerRef: refs.npcStaggerRef,
    playSound,
    onUsed: onAbilityUsed,
  });

  // Expansão de Domínio do samurion com o machado do Escanor ------------------
  const escanorDomain = useEscanorDomain({
    enabled: samuelWeapon === "escanorAxe" && !samuelSummoning,
    player,
    setPlayer,
    npc,
    npcClass: npcData.class,
    npcHP: battle.npcHP,
    npcMaxHp: battle.npcMaxHp,
    setNpcHP: battle.setNpcHP,
    hasNextPhase: battle.npcPhase < getNpcPhaseCount(npcType, npcData.class),
    onNpcKilled: handleDomainExpansionKill,
    vampirism: battle.vampirism,
    playerMaxHp: battle.playerMaxHp,
    setPlayerHP: battle.setPlayerHP,
    spawnDamageNumber: battle.spawnDamageNumber,
    registerHitRef: refs.registerHitRef,
    freezeActionsUntilRef,
    timeRef: refs.timeRef,
    isPausedRef,
    isMenuOpen,
    battleEndedRef: battle.isEnding,
    disabledRef: cloneDisabledRef,
    charges: battle.delicia,
    chargesMax: battle.hitsToSpecial,
    setDelicia: battle.setDelicia,
    playSound,
  });
  samuelDomainActiveRef.current =
    gutsSkills.domain.active || escanorDomain.active;

  // Expansão de Domínio do yvel (Unlimited Blade Works) ----------------------
  const yvelBladeWorks = useUnlimitedBladeWorks({
    player,
    charges: battle.delicia,
    chargesMax: battle.hitsToSpecial,
    setDelicia: battle.setDelicia,
    freezeActionsUntilRef,
    isPausedRef,
    isMenuOpen,
    battleEndedRef: battle.isEnding,
    disabledRef: cloneDisabledRef,
    equipWeapon: equipYvelWeapon,
  });

  const yvelThrow = useYvelThrowWeapon({
    player,
    setPlayer,
    weapon: yvelWeapon,
    dropWeapon: dropYvelWeapon,
    npc,
    summons,
    isPausedRef,
    cooldownReduction: battle.char.stats.cooldownReduction,
    playSound,
    onUsed: onAbilityUsed,
    freezeActionsUntilRef,
    disabledRef: cloneDisabledRef,
    battleEndedRef: battle.isEnding,
    areaHit: handleAbilityAreaHit,
  });

  const yvelFalling = useYvelFallingWeapons({
    active: yvelBladeWorks.active,
    player,
    weapon: yvelWeapon,
    equipWeapon: equipYvelWeapon,
    isPausedRef,
    battleEndedRef: battle.isEnding,
    playSound,
  });

  /**
   * Botão de troca do Yvel. Dentro da janela do Unlimited Blade Works ele abre
   * o arsenal (sem mana e sem carga de Expansão — o domínio já foi pago com a
   * barra inteira); fora dela, sorteia pagando mana e rende carga como
   * qualquer habilidade. Desarmado, copia a arma do inimigo de graça: cobrar
   * mana o deixaria preso de mãos vazias.
   */
  const { openSelector: openBladeWorksSelector } = yvelBladeWorks;
  const handleWeaponSwitch = useCallback(() => {
    if (openBladeWorksSelector()) return;
    const unarmed = yvelWeapon === undefined;
    const mana = battleManaRef.current;
    if (!unarmed && mana && !mana.consumeMana(YVEL_WEAPON_SWITCH_MANA_COST)) {
      return;
    }
    if (!switchWeapon()) return;
    if (unarmed) {
      setPlayer((p) =>
        ALL_PREDICATES.isReady(p.state) ? { ...p, state: "copyArm" } : p,
      );
    }
    onAbilityUsed();
  }, [
    battleManaRef,
    onAbilityUsed,
    openBladeWorksSelector,
    setPlayer,
    switchWeapon,
    yvelWeapon,
  ]);

  // Expansão de Domínio do natsuki (Muryōkūsho) ------------------------------
  // Domínio próprio: congela o mundo, segura a pose `rioiki.webp` por 5s e
  // drena 0,2% da vida MÁXIMA de todos os inimigos a cada 50ms. No fim, se
  // alguém sobreviveu, o `expansion.webp` estilhaça e desce.
  const {
    active: natsukiDomainActive,
    shattering: natsukiDomainShattering,
    press: muryokushoPress,
    usable: muryokushoUsable,
  } = useMuryokushoExpansion({
    player,
    setPlayer,
    npc,
    npcHP: battle.npcHP,
    npcMaxHp: battle.npcMaxHp,
    setNpcHP: battle.setNpcHP,
    summons,
    setSummons,
    spawnDamageNumber: battle.spawnDamageNumber,
    freezeActionsUntilRef,
    battleManaRef,
    timeRef: refs.timeRef,
    isPausedRef,
    isMenuOpen,
    battleEndedRef: battle.isEnding,
    disabledRef: cloneDisabledRef,
    startSpecialIntro,
    playSound,
    charges: battle.delicia,
    chargesMax: battle.hitsToSpecial,
    setDelicia: battle.setDelicia,
  });

  const {
    active: ematronHakaiActive,
    shattering: ematronHakaiShattering,
    press: hakaiPress,
    usable: hakaiUsable,
    cloneVisual: ematronHakaiClone,
    hakai: ematronHakai,
  } = useHakaiExpansion({
    player,
    setPlayer,
    npc: { x: npc.x, y: npc.y },
    npcHP: battle.npcHP,
    npcMaxHp: battle.npcMaxHp,
    setNpcHP: battle.setNpcHP,
    summons,
    setSummons,
    spawnDamageNumber: battle.spawnDamageNumber,
    freezeActionsUntilRef,
    battleManaRef,
    timeRef: refs.timeRef,
    isPausedRef,
    isMenuOpen,
    battleEndedRef: battle.isEnding,
    disabledRef: cloneDisabledRef,
    startSpecialIntro,
    playSound,
    charges: battle.delicia,
    chargesMax: battle.hitsToSpecial,
    setDelicia: battle.setDelicia,
  });

  /**
   * Autodestruição do Machine Gama (issue #518): 80% da vida máxima de todo
   * inimigo no raio. É fração da vida, como um execute, então não passa pela
   * armadura.
   */
  const selfDestructBlast = (x: number, y: number) => {
    const { BLAST_RADIUS, SELF_DESTRUCT_RATIO } = BabidiDomainConstants;
    const inRange = (target: { x: number; y: number }) =>
      Math.hypot(target.x - x, target.y - y) <= BLAST_RADIUS;

    if (battle.npcHP > 0 && inRange(npc)) {
      const damage = Math.floor(battle.npcMaxHp * SELF_DESTRUCT_RATIO);
      battle.setNpcHP((hp) => Math.max(0, hp - damage));
      battle.spawnDamageNumber(damage, npc.x, npc.y, "npc");
    }
    const caught = summons.filter(
      (s) => s.hp > 0 && !s.isDying && inRange(s),
    );
    if (caught.length === 0) return;
    const lossOf = (s: { maxHp: number }) =>
      Math.floor(s.maxHp * SELF_DESTRUCT_RATIO);
    for (const summon of caught) {
      battle.spawnDamageNumber(lossOf(summon), summon.x, summon.y, "summon");
      if (summon.hp <= lossOf(summon)) giveSummonRewards("rare");
    }
    const caughtIds = new Set(caught.map((s) => s.id));
    setSummons((prev) =>
      prev.map((s) =>
        caughtIds.has(s.id) ? { ...s, hp: Math.max(0, s.hp - lossOf(s)) } : s,
      ),
    );
  };

  const {
    domainExpansionActive: babidiDomainActive,
    domainExpansionShattering: babidiDomainShattering,
    press: babidiDomainPress,
    usable: babidiDomainUsable,
    machineGama: babidiMachineGama,
    machineGamaShield: babidiMachineGamaShield,
    hitMachineGama: babidiHitMachineGama,
    breakMachineGama: babidiBreakMachineGama,
    machineGamaControl: babidiMachineGamaControl,
  } = useBabidiDomainExpansion({
    player,
    setPlayer,
    playerMaxHp: battle.playerMaxHp,
    shieldRef: machineGamaShieldRef,
    npc: { x: npc.x, y: npc.y },
    freezeActionsUntilRef,
    disabledRef: cloneDisabledRef,
    isPausedRef,
    battleEndedRef: battle.isEnding,
    startSpecialIntro,
    setDelicia: battle.setDelicia,
    charges: battle.delicia,
    chargesMax: battle.hitsToSpecial,
    playerSize: PLAYER_SIZE,
    onBlast: ({ x, y }, selfDestruct) => {
      playSound("explosion");
      if (selfDestruct) {
        selfDestructBlast(x, y);
        return;
      }
      handleAbilityAreaHit(
        "machineGamaSelfDestruct",
        x,
        y,
        BabidiDomainConstants.BLAST_RADIUS,
        BabidiDomainConstants.BLAST_DAMAGE,
      );
    },
  });

  machineGamaBreakRef.current = babidiBreakMachineGama;
  machineGamaHitRef.current = babidiHitMachineGama;

  const babidiMachineGamaSelfDestruct = useCallback(() => {
    if (!player.machineGamaControl || isPausedRef.current) return;
    babidiBreakMachineGama(true);
  }, [player.machineGamaControl, babidiBreakMachineGama, isPausedRef]);

  // Propulsores: botão liga/desliga (#712). A subida e a flutuação são da
  // gravidade (`useGravity`); aqui só muda a chave. O lock de ação vale também
  // para ela, senão daria para voar no meio de uma cutscene.
  const babidiMachineGamaThrustersPress = useCallback(() => {
    if (freezeActionsUntilRef.current > Date.now()) return;
    if (isPausedRef.current) return;
    // Desligar é sempre permitido; ligar exige energia para o primeiro gasto.
    const mana = battleManaRef.current;
    const outOfEnergy =
      !!mana && mana.playerMana < BabidiDomainConstants.THRUSTERS_COST;
    setPlayer((p) => {
      if (!p.machineGamaControl || p.throwStartTime > 0) return p;
      if (!p.machineGamaThrusters && outOfEnergy) return p;
      return p.machineGamaThrusters
        ? { ...p, machineGamaThrusters: false, velY: 0, state: "falling" }
        : { ...p, machineGamaThrusters: true, velY: 0, state: "jump" };
    });
  }, [battleManaRef, freezeActionsUntilRef, isPausedRef, setPlayer]);

  const babidiMachineGamaLaser = useMachineGamaLaser({
    player,
    PLAYER_SIZE,
    char: battle.char,
    playerClass,
    cooldownReduction: battle.char.stats.cooldownReduction,
    npc,
    npcArmor: battle.npcArmor,
    setNpcHP: battle.setNpcHP,
    summons,
    setSummons,
    giveSummonRewards,
    vampirism: battle.vampirism,
    playerMaxHp: battle.playerMaxHp,
    setPlayerHP: battle.setPlayerHP,
    spawnDamageNumber: battle.spawnDamageNumber,
    registerHitRef: refs.registerHitRef,
    freezeActionsUntilRef,
    isPausedRef,
    battleEndedRef: battle.isEnding,
    playSound,
  });

  // Propulsores gastam a energia dimensional (a mana do Babidi) enquanto o
  // Machine Gama flutua; sem energia ele cai, mas continua sob controle: quem o
  // tira da luta é a vida dele (#709). A carga de especial não serve de
  // combustível: a Expansão a zera ao ser ativada, e ele nem decolava.
  const thrustersOn = !!player.machineGamaControl && !!player.machineGamaThrusters;
  useEffect(() => {
    if (!thrustersOn) return;
    const interval = setGameInterval(() => {
      if (isPausedRef.current) return;
      const mana = battleManaRef.current;
      if (!mana || mana.consumeMana(BabidiDomainConstants.THRUSTERS_COST)) {
        return;
      }
      setPlayer((p) =>
        p.machineGamaThrusters
          ? { ...p, machineGamaThrusters: false, state: "falling" }
          : p,
      );
    }, BabidiDomainConstants.THRUSTERS_COST_EVERY_MS);
    return () => clearGameInterval(interval);
  }, [thrustersOn, battleManaRef, isPausedRef, setPlayer]);

  // Domínio Machine Gama: mísseis automáticos que saem da cabeça dele, esteja
  // ele chegando sozinho ou já sob controle. Lê a posição por ref: com o player
  // nas deps, cada passo reiniciava a contagem e os mísseis não acabavam.
  const machineGamaOriginRef = useLatestRef(
    babidiMachineGama ?? (player.machineGamaControl ? player : null),
  );
  useEffect(() => {
    if (!babidiDomainActive) return;
    let count = 0;
    const interval = setGameInterval(() => {
      if (isPausedRef.current) return;
      const origin = machineGamaOriginRef.current;
      if (!origin) return;
      count += 1;
      babidiMissileFireBurstRef.current?.(
        getMachineGamaHead(origin, PLAYER_SIZE),
        1,
        0,
      );
      if (count >= BabidiDomainConstants.DOMAIN_MISSILES) {
        clearGameInterval(interval);
      }
    }, BabidiDomainConstants.DOMAIN_MISSILE_EVERY_MS);
    return () => clearGameInterval(interval);
  }, [babidiDomainActive, isPausedRef, machineGamaOriginRef, PLAYER_SIZE]);

  // Preenchimento (`expansion.webp`) e quebra do vidro são um só para toda
  // Expansão de Domínio: o marshadow mostra durante a varredura, o natsuki
  // durante os 5s do dreno.
  const domainBackgroundActive =
    domainExpansionActive ||
    natsukiDomainActive ||
    ematronHakaiActive ||
    gutsSkills.domain.active ||
    escanorDomain.active ||
    babidiDomainActive;
  const domainShattering =
    domainExpansionShattering ||
    natsukiDomainShattering ||
    ematronHakaiShattering ||
    gutsSkills.domain.shattering ||
    escanorDomain.shattering ||
    babidiDomainShattering;

  // "Gran Rey Cero" do marshadow ------------------------------------------------
  // Lâmina de 500px que corre por quadro; disponível na forma normal (os
  // sprites ficam em `habilities/granReyCero/`, fora da pasta vastolordForm).
  const {
    effect: granReyCeroEffect,
    press: granReyCeroPress,
    usable: granReyCeroUsable,
    remaining: granReyCeroRemaining,
  } = useGranReyCero({
    player,
    setPlayer,
    char: battle.char,
    playerClass,
    npc,
    summons,
    setSummons,
    setNpcHP: battle.setNpcHP,
    npcArmor: battle.npcArmor,
    vampirism: battle.vampirism,
    playerMaxHp: battle.playerMaxHp,
    setPlayerHP: battle.setPlayerHP,
    giveSummonRewards,
    spawnDamageNumber: battle.spawnDamageNumber,
    registerHitRef: refs.registerHitRef,
    freezeActionsUntilRef,
    isPausedRef,
    isMenuOpenRef,
    battleEndedRef: battle.isEnding,
    disabledRef: cloneDisabledRef,
    startSpecialIntro,
    playSound,
    onUsed: onAbilityUsed,
    cooldownReduction: battle.char.stats.cooldownReduction,
    energy: battle.energy,
    spendEnergy: battle.spendEnergy,
  });

  // Esferas do natsuki (blue/red) ---------------------------------------------
  const natsukiSpheres = useNatsukiSpheres({
    player,
    setPlayer,
    battle,
    npc,
    summons,
    setSummons,
    playerClass,
    progress,
    giveSummonRewards,
    battleManaRef,
    freezeActionsUntilRef,
    timeRef: refs.timeRef,
    refs,
    playSound,
    startSpecialIntro,
    onUsed: onAbilityUsed,
    isPausedRef,
    isMenuOpenRef,
    disabledRef: cloneDisabledRef,
    battleEndedRef: battle.isEnding,
    specialDamageRatio,
    playerProjectileRef,
  });

  // Bomb drop do babidi (Energia Dimensional) --------------------------------
  const bombDrop = useBabidiBombDrop({
    player,
    setPlayer,
    npc: { x: npc.x, y: npc.y },
    battleManaRef,
    freezeActionsUntilRef,
    isPausedRef,
    disabledRef: cloneDisabledRef,
    battleEndedRef: battle.isEnding,
    playSound,
    onHit: () => {
      battle.playerHit(
        1,
        true,
        true,
        getAbilityDamageType("dimensionalPortal"),
      );
    },
    onUsed: onAbilityUsed,
    cooldownReduction: battle.char.stats.cooldownReduction,
  });

  // Modo Tóxico do babidi (#438) --------------------------------------------
  const toxicForm = useBabidiToxicForm({
    player,
    battleManaRef,
    freezeActionsUntilRef,
    isPausedRef,
    disabledRef: cloneDisabledRef,
    battleEndedRef: battle.isEnding,
    blocked: babidiMachineGamaControl,
    onUsed: onAbilityUsed,
    onPoison: () => {
      npcEnchantUntilRef.current.poison = Math.max(
        npcEnchantUntilRef.current.poison,
        Date.now() + BabidiToxicFormConstants.POISON_DURATION_MS,
      );
      refs.spawnDamageRef.current?.(0, npc.x, npc.y, "poison");
    },
    cooldownReduction: battle.char.stats.cooldownReduction,
  });
  babidiToxicHitRef.current = toxicForm.onMainBasicHit;

  const domainExpansionAbilities = {
    mugetsu: {
      press: mugetsuPress,
      usable: mugetsuUsable,
    },
    muryokusho: {
      press: muryokushoPress,
      usable: muryokushoUsable,
    },
    hakai: {
      press: hakaiPress,
      usable: hakaiUsable,
    },
    machineGama: {
      press: babidiDomainPress,
      usable: babidiDomainUsable,
    },
    unlimitedBladeWorks: {
      press: yvelBladeWorks.press,
      usable: yvelBladeWorks.usable,
    },
    eclipse: {
      press: gutsSkills.domain.press,
      usable: gutsSkills.domain.usable,
    },
    cruelSun: {
      press: escanorDomain.press,
      usable: escanorDomain.usable,
    },
    kartSwarm: {
      press: kartDomain.press,
      usable: kartDomain.usable,
    },
  } as const;

  const domainExpansionAbility =
    domainExpansionAbilities[
      domainConfig.kind as keyof typeof domainExpansionAbilities
    ];

  return {
    ...natsukiSpheres,
    petSkillVisual,
    babidiBombDrop: bombDrop.visual,
    babidiBombDropPress: bombDrop.press,
    babidiBombDropUsable: bombDrop.usable,
    babidiBombDropRemaining: bombDrop.remaining,
    babidiToxicFormActive: toxicForm.active,
    babidiToxicFormPress: toxicForm.press,
    babidiToxicFormUsable: toxicForm.usable,
    babidiToxicFormRemaining: toxicForm.remaining,
    babidiResetPortals: () => {},
    battle,
    npc,
    charge,
    yvelWeapon,
    switchWeapon: handleWeaponSwitch,
    samuelWeapon,
    samuelSummoning,
    grimoirePress: handleGrimoire,
    grimoireRemaining,
    drikaArm,
    sigiloPhase,
    sigiloOpen,
    pentagramVisible,
    selectedArmIcon,
    openSigilo,
    closeSigilo,
    selectSigiloArm: handleSigiloSelect,
    grabFlipped,
    grabbedTimerRef,
    setIsGrabbed,
    killCounter,
    saveDataRef,
    npcRootedUntilRef,
    rootedSummonsUntilRef,
    npcEnchantUntilRef,
    controlsDisabled,
    comboCount,
    comboRank,
    comboProgress: comboProgressValue,
    nextRank,
    resetCombo,
    handleCursedEnergyConversion,
    handleBlink,
    handleActivateDivergentFist,
    playerProjectile,
    specialIntroActive,
    specialIntroCharacter,
    specialIntroForm,
    extraPunches,
    extraPunchSprite,
    killerQueen,
    bombTargets,
    killerQueenSprite,
    bombSprite,
    explosionSprite,
    ematronClone: ematronHakai
      ? null
      : ematronHakaiActive
        ? ematronHakaiClone
        : ematronClone,
    clonePress,
    cloneRelease,
    cloneUsable,
    genkiDamaVisual,
    genkiDamaPress,
    genkiDamaRelease,
    genkiDamaUsable,
    vastolordLaser,
    vastolordLaserPress,
    vastolordLaserUsable,
    vastolordLaserStacks,
    kamehameha,
    kamehamehaPress,
    kamehamehaUsable,
    atomicHalo,
    atomicExplosion,
    atomicCuts,
    atomicFlash,
    atomicPress,
    atomicUsable,
    atomicRemaining,
    activeAbilityPress: openActiveAbility,
    laricell,
    bombKart,
    kartDomain,
    activeAbilityUsable: activeAbilityRemaining <= 0,
    activeAbilityRemaining,
    specialIntroAbility,
    mugetsuSweep,
    domainExpansionActive,
    babidiDomainActive,
    babidiMachineGama,
    babidiMachineGamaControl,
    babidiMachineGamaSelfDestruct,
    babidiMachineGamaThrustersPress,
    babidiMachineGamaLaser,
    babidiMachineGamaShield,
    mugetsuBlink,
    // Mesmo par de props para os três efeitos: o marshadow usa o mugetsu
    // (cutin + varredura), o natsuki a Muryōkūsho (dreno contínuo) e os demais
    // o burst (dano em área).
    domainExpansionPress: domainExpansionAbility?.press ?? domainBurstPress,

    domainExpansionUsable: domainExpansionAbility?.usable ?? domainBurstUsable,
    domainBurstActive: domainBurstActive || yvelBladeWorks.introActive,
    yvelBladeWorks,
    mageElements,
    yvelThrow,
    yvelFalling,
    mageSpells,
    yraSeals,
    gutsSkills,
    samuelWeaponSkills,
    escanorDomain,
    domainBackgroundActive,
    domainShattering,
    granReyCeroEffect,
    granReyCeroPress,
    granReyCeroUsable,
    granReyCeroRemaining,
    bankaiActive: bankai.active,
    bankaiActiveRemainingMs: bankai.activeRemainingMs,
    bankaiPress: bankai.press,
    bankaiUsable: bankai.usable,
    bankaiRemaining: bankai.remaining,
    disintegrating,
    babidiEnergyProjectiles: babidiEnergy.projectiles,
    babidiMissileProjectiles: [
      ...babidiMissile.missiles,
      ...fishingNetMissiles,
    ],
    fishingNet,
    fishingNetPress,
    fishingNetUsable: fishingNetRemaining <= 0,
    fishingNetRemaining,
    babidiAttackVariant: babidiEnergy.attackVariant,
    babidiShieldSides: babidiShield.sides,
    onBabidiShieldEnd: babidiShield.end,
    hakai: ematronHakai,
  };
}
