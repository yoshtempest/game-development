import { useCallback, useEffect, useRef } from "react";
import { useBattleCore } from "@/hooks/battle/main/battleCore/useBattleCore";
import { useLatestRef } from "@/hooks/useLatestRef";
import { useThrowAnimation } from "@/hooks/battle/throw/useThrowAnimation";
import { useSpecialIntro } from "@/hooks/battle/modals/specialIntro/useSpecialIntro";
import { useBabidiEnergyAttack } from "@/hooks/battle/player/characters/babidi/energyAttack/useEnergyAttack";
import { useBabidiMissile } from "@/hooks/battle/player/characters/babidi/missile/useMissile";
import { useBattleDamage } from "@/hooks/battle/main/battleDamage/useBattleDamage";
import { useBattleEntities } from "@/hooks/battle/main/battleEntities/useBattleEntities";
import { useBattleCombatActions } from "@/hooks/battle/main/battleCombatActions/useBattleCombatActions";
import { usePhaseTransition } from "@/hooks/battle/death/phaseTransition/usePhaseTransition";
import { useSigilo } from "@/hooks/battle/player/characters/drika/useSigilo";
import { useDrikaAbilities } from "@/hooks/battle/player/characters/drika/useDrikaAbilities";
import { useRickPrimeAssist } from "@/hooks/battle/useRickPrimeAssist";
import { useBattleSync } from "@/hooks/battle/sync/useSync";
import { useStatusDots } from "@/hooks/battle/effects/statusDots/useStatusDots";
import { useTrainingEffects } from "@/hooks/battle/effects/useTrainingEffects";
import { useSrGuaxinimBattle } from "@/hooks/battle/player/characters/srGuaxinim/battle/useSrGuaxinimBattle";
import { getProjectileDestructionHpByKind } from "@/gameRules/npc/projectile/projectileHp";
import { gainAbilityCharge, gainSpecial } from "@/gameRules/battle/special";
import { SAMUEL_GRIMOIRE_STAMINA_COST } from "@/data/characters/samurion/stamina";
import type { BabidiTarget } from "@/utils/types/character/babidi";
import { useLaricellCooldown } from "@/hooks/battle/player/characters/laricell/useLaricellCooldown";
import { SAMUEL_GRIMOIRE_COOLDOWN_MS } from "@/data/characters/samurion/grimoire";
import { isGutsState } from "@/gameRules/battle/characters/samurion/gutsSkills";
import type { BattleCombatProps } from "@/hooks/battle/main/battleCore/types";
import { isSamuelWeaponSkillState } from "@/gameRules/battle/characters/samurion/weaponSkills";
import { useCombatPetSkill } from "./useCombatPetSkill";
import { useCombatActiveAbility } from "./useCombatActiveAbility";
import { useCombatControls } from "./useCombatControls";
import { useCombatAbilities } from "./useCombatAbilities";
import { useCombatDomains } from "./useCombatDomains";
import { useCombatMagicAndWeapons } from "./useCombatMagicAndWeapons";
import { useCombatTimedDomains } from "./useCombatTimedDomains";
import { useCombatMachineGama } from "./useCombatMachineGama";
import { useCombatRangedAbilities } from "./useCombatRangedAbilities";

export function useBattleCombat(props: BattleCombatProps) {
  const {
    refs,
    npcType,
    isAlfa,
    training,
    PLAYER_SIZE,
    lootActiveRef,
    battleManaRef,
    isPausedRef,
    isMenuOpenRef,
    isMenuOpen,
    honoredOneActiveRef,
    honoredFleeRef,
    honoredSequence,
    honoredRegenActive,
    babidiPassiveDebuff = false,
    vastolordActive,
    extendVastolordRef,
    cursedEnergyEnabled,
    triggerBlink,
    divergentFistActive,
    divergentFistRef,
    setDivergentFistActive,
  } = props;
  const core = useBattleCore(props);
  const {
    battle,
    npc,
    targeting,
    grabFlipped,
    isThrown,
    setIsThrown,
    grabbedTimerRef,
    setIsGrabbed,
    killCounter,
    resetBattleNavbarRef,
    saveDataRef,
    npcRootedUntilRef,
    rootedSummonsUntilRef,
    npcBlindRef,
    setModeRef,
    closeInventoryRef,
    closeNavbarRef,
    player,
    setPlayer,
    playSound,
    startAbility,
    difficulty,
    playerClass,
    setPlayerState,
    alfaIntroActive,
    progress,
    npcData,
    npcLevel,
    npcStats,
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
    clearAllies,
    giveSummonRewards,
    incrementBlockCounter,
    incrementDamageTaken,
    incrementDodgeCounter,
    incrementDamageDealt,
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
    forcePunchRef,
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
    samuelWeapon,
    samuelSummoning,
    cycleSamuelWeapon,
    babidiShield,
  } = core;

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

  const { weaponEnchantmentRef, npcEnchantUntilRef, petSkillVisual } =
    useCombatPetSkill({ core, props, rootDurationMs });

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
    specialIntroBackgroundFile,
    startSpecialIntro,
    cancelSpecialIntro,
  } = useSpecialIntro({ setTimeScale, resetTimeScale, isMenuOpen });

  // O gatilho de O Abençoado (definido lá em cima) cancela a intro pendente.
  cancelSpecialIntroRef.current = cancelSpecialIntro;

  // Carregar energia vale para todos desde o nível 1 (#737). O SrGuaxinim
  // também entra: o press já dispara o ORA e, se o botão continuar segurado
  // por mais de 500ms, ele solta a pose de ataque e passa a carregar.
  const canCharge = !player.machineGamaControl;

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

  const { openActiveAbility, activeAbilityRemaining } = useCombatActiveAbility({
    core,
    props,
    handleSpecialHit,
    startSpecialIntro,
  });

  useCombatControls({
    core,
    props,
    babidiMissileFireBurstRef,
    battleLocked,
    oraPress,
    handlePlayerHit,
    canCharge,
    charge,
    oraRelease,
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

  const {
    kartDomain,
    ematronClone,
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
    laricell,
    bombKart,
    strayCat,
    ematronForms,
    bankai,
  } = useCombatAbilities({
    core,
    props,
    onAbilityUsed,
    cloneDisabledRef,
    isKillerQueenBusy: killerQueen.active,
    handleAbilityAreaHit,
    onUtilityAbilityUsed,
    handleGenkiDamaExplode,
    startSpecialIntro,
    handleAtomicBoom,
  });

  const {
    handleDomainExpansionKill,
    domainExpansionActive,
    domainExpansionShattering,
    mugetsuPress,
    mugetsuUsable,
    domainConfig,
    mugetsuSweep,
    mugetsuBlink,
    domainBurstPress,
    domainBurstUsable,
    domainBurstActive,
    disintegrating,
  } = useCombatDomains({
    props,
    core,
    cloneDisabledRef,
    startSpecialIntro,
    handleDomainBurst,
  });

  const {
    gutsSkills,
    escanorDomain,
    yvelBladeWorks,
    handleWeaponSwitch,
    mageElements,
    yvelThrow,
    yvelFalling,
    mageSpells,
    yraSeals,
    samuelWeaponSkills,
  } = useCombatMagicAndWeapons({
    core,
    props,
    cloneDisabledRef,
    npcEnchantUntilRef,
    handleAbilityAreaHit,
    onAbilityUsed,
    babidiOnHitRef,
    yraFireRef,
    summonsConfusedUntilRef,
    handleDomainExpansionKill,
    samuelDomainActiveRef,
  });

  const {
    natsukiDomainActive,
    ematronHakaiActive,
    natsukiDomainShattering,
    ematronHakaiShattering,
    muryokushoPress,
    muryokushoUsable,
    hakaiPress,
    hakaiUsable,
    ematronHakai,
    ematronHakaiClone,
  } = useCombatTimedDomains({
    core,
    props,
    cloneDisabledRef,
    startSpecialIntro,
  });

  const {
    babidiDomainActive,
    babidiDomainShattering,
    babidiMachineGamaControl,
    babidiDomainPress,
    babidiDomainUsable,
    babidiMachineGama,
    babidiMachineGamaSelfDestruct,
    babidiMachineGamaThrustersPress,
    babidiMachineGamaLaser,
    babidiMachineGamaShield,
  } = useCombatMachineGama({
    core,
    props,
    cloneDisabledRef,
    startSpecialIntro,
    handleAbilityAreaHit,
    babidiMissileFireBurstRef,
  });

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

  const {
    natsukiSpheres,
    bombDrop,
    toxicForm,
    granReyCeroEffect,
    granReyCeroPress,
    granReyCeroUsable,
    granReyCeroRemaining,
  } = useCombatRangedAbilities({
    core,
    props,
    cloneDisabledRef,
    startSpecialIntro,
    onAbilityUsed,
    specialDamageRatio,
    babidiMachineGamaControl,
    npcEnchantUntilRef,
    babidiToxicHitRef,
  });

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

  const drikaAbilities = useDrikaAbilities({
    enabled: player.character === "drika",
    arm: drikaArm,
    player,
    npc,
    summons,
    playerMaxHp: battle.playerMaxHp,
    setPlayerHP: battle.setPlayerHP,
    freezeActionsUntilRef: core.freezeActionsUntilRef,
    isPausedRef,
    battleEndedRef: battle.isEnding,
    npcRootedUntilRef,
    rootedSummonsUntilRef,
    playSound,
    startSpecialIntro,
    areaHit: handleAbilityAreaHit,
    onUsed: onAbilityUsed,
  });

  useRickPrimeAssist({
    npcType,
    playerCharacter: player.character,
    npcRootedUntilRef,
    isPausedRef,
    battleEndedRef: battle.isEnding,
    playSound,
  });

  // Drika: cada hit acertado rola chance de alma (20%/50% crit, ou 2%/20% na ThrowScythe),
  // cura na Bala Divina e, com a faca, derruba uma poça de sangue no chão (#921-#926).
  if (player.character === "drika") {
    const prevOnDamageDealt = refs.onDamageDealtRef.current;
    refs.onDamageDealtRef.current = (amount, kind, isCrit) => {
      prevOnDamageDealt?.(amount, kind, isCrit);
      drikaAbilities.onBasicHit(amount, isCrit === true, npc.x, npc.y);
    };
  }

  return {
    ...natsukiSpheres,
    petSkillVisual,
    drikaAbilities,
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
    sigiloPhase: drikaAbilities.throwingScythe ? "throwScythe" : sigiloPhase,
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
    specialIntroBackgroundFile,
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
    strayCat,
    ematronForms,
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
