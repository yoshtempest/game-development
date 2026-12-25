import { useLatestRef } from "@/hooks/useLatestRef";
import { useSpecialIntro } from "@/hooks/battle/modals/specialIntro/useSpecialIntro";
import { useBattleDamage } from "@/hooks/battle/main/battleDamage/useBattleDamage";
import { useKartDomain } from "@/hooks/battle/player/characters/srGuaxinim/kartDomain/useKartDomain";
import { useAirBubble } from "@/hooks/battle/player/characters/srGuaxinim/airBubble/useAirBubble";
import { useStrayCat } from "@/hooks/battle/player/characters/srGuaxinim/strayCat/useStrayCat";
import { useEmatronForms } from "@/hooks/battle/player/characters/ematron/forms/useEmatronForms";
import { useEmatronKi } from "@/hooks/battle/player/characters/ematron/forms/useEmatronKi";
import { getFormDamage } from "@/gameRules/battle/characters/ematron/forms";
import { useArenaSprings } from "@/hooks/battle/player/arena/useArenaSprings";
import { useBombKart } from "@/hooks/battle/player/characters/srGuaxinim/bombKart/useBombKart";
import { useLaricellAbilities } from "@/hooks/battle/player/characters/laricell/useLaricellAbilities";
import { useEmatronClone } from "@/hooks/battle/player/characters/ematron/clone/useClone";
import { useEmatronGenkiDama } from "@/hooks/battle/player/characters/ematron/genkiDama/useGenkiDama";
import { useVastolordLaser } from "@/hooks/battle/player/characters/marshadow/vastolordLaser/useVastolordLaser";
import { useKamehameha } from "@/hooks/battle/player/characters/ematron/kamehameha/useKamehameha";
import { useVastolordRoar } from "@/hooks/battle/player/characters/marshadow/vastolordRoar/useVastolordRoar";
import { useAtomic } from "@/hooks/battle/player/characters/marshadow/atomic/useAtomic";
import { useBankai } from "@/hooks/battle/player/characters/marshadow/bankai/useBankai";
import type { BattleCombatProps } from "@/hooks/battle/main/battleCore/types";
import type { RefObject } from "react";
import type { BattleCoreResult } from "./types";

type Params = {
  core: BattleCoreResult;
  props: BattleCombatProps;
  onAbilityUsed: (times?: number) => void;
  cloneDisabledRef: RefObject<boolean>;
  isKillerQueenBusy: boolean;
  handleAbilityAreaHit: ReturnType<
    typeof useBattleDamage
  >["handleAbilityAreaHit"];
  onUtilityAbilityUsed: () => void;
  handleGenkiDamaExplode: ReturnType<
    typeof useBattleDamage
  >["handleGenkiDamaExplode"];
  startSpecialIntro: ReturnType<typeof useSpecialIntro>["startSpecialIntro"];
  handleAtomicBoom: ReturnType<typeof useBattleDamage>["handleAtomicBoom"];
};

/** Habilidades com botão próprio do srGuaxinim, Laricell, Ematron e Marshadow. */
export function useCombatAbilities({
  core,
  props,
  onAbilityUsed,
  cloneDisabledRef,
  isKillerQueenBusy,
  handleAbilityAreaHit,
  onUtilityAbilityUsed,
  handleGenkiDamaExplode,
  startSpecialIntro,
  handleAtomicBoom,
}: Params) {
  const {
    player,
    npc,
    summons,
    battle,
    playSound,
    freezeActionsUntilRef,
    setPlayer,
    barrierRef,
    npcBlindRef,
    laricellVampireActive,
    setLaricellVampireActive,
    setTimeScale,
    resetTimeScale,
    honoredFallRef,
    genkiDamaRiseStartRef,
    genkiDamaRiseStartYRef,
    playerClass,
    setSummons,
    giveSummonRewards,
    addVastolordLaserChargeRef,
  } = core;
  const {
    isPausedRef,
    battleManaRef,
    obstacles,
    PLAYER_SIZE,
    vastolordActive,
    refs,
    isMenuOpenRef,
    transformationFrame,
    npcType,
    bankaiActiveRef,
    ematronFormsState,
  } = props;

  useArenaSprings({ arena: npc.ai?.arena, setPlayer });

  const srGuaxinimBombProps = {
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
  };
  const bombKart = useBombKart(srGuaxinimBombProps);
  const airBubble = useAirBubble(srGuaxinimBombProps);
  const strayCat = useStrayCat({ ...srGuaxinimBombProps, isKillerQueenBusy });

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

  // Formas do Ematron (#247): dano e armadura já saem do funil comum.
  const ematronForms = useEmatronForms({
    ...ematronFormsState,
    player,
    setPlayer,
    freezeActionsUntilRef,
    isPausedRef,
    battleEndedRef: battle.isEnding,
    disabledRef: cloneDisabledRef,
    cooldownReduction: battle.char.stats.cooldownReduction,
    playSound,
    onUsed: onAbilityUsed,
  });
  const ematronKiRef = useEmatronKi(battleManaRef, ematronFormsState.forms);

  const {
    cloneVisual: ematronClone,
    press: clonePress,
    release: cloneRelease,
    canUse: cloneUsable,
  } = useEmatronClone({
    player,
    setPlayer,
    battleManaRef: ematronKiRef,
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
    battleManaRef: ematronKiRef,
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
    damageMultiplier: getFormDamage(ematronFormsState.forms),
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

  return {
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
    airBubble,
    strayCat,
    ematronForms,
    bankai,
  };
}
