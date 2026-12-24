import { useCallback } from "react";
import { useBattleDamage } from "@/hooks/battle/main/battleDamage/useBattleDamage";
import { getNpcPhaseCount } from "@/data/npc";
import { useMageSpells } from "@/hooks/battle/player/characters/mage/useMageSpells";
import { useYraSeals } from "@/hooks/battle/player/characters/yra/useYraSeals";
import { useMageElements } from "@/hooks/battle/player/characters/mage/useMageElements";
import { useYvelFallingWeapons } from "@/hooks/battle/player/characters/yvel/fallingWeapons/useYvelFallingWeapons";
import { useYvelThrowWeapon } from "@/hooks/battle/player/characters/yvel/throwWeapon/useYvelThrowWeapon";
import { useUnlimitedBladeWorks } from "@/hooks/battle/player/characters/yvel/useUnlimitedBladeWorks";
import { ALL_PREDICATES } from "@/gameRules/battle/playerStates";
import { YVEL_WEAPON_SWITCH_MANA_COST } from "@/gameRules/battle/mana";
import type { BabidiTarget } from "@/utils/types/character/babidi";
import { useGutsSkills } from "@/hooks/battle/player/characters/samurion/guts/useGutsSkills";
import { useEscanorDomain } from "@/hooks/battle/player/characters/samurion/useEscanorDomain";
import type { BattleCombatProps } from "@/hooks/battle/main/battleCore/types";
import { useSamuelWeaponSkills } from "@/hooks/battle/player/characters/samurion/useWeaponSkills";
import type { RefObject } from "react";
import type { BattleCoreResult } from "./types";

type Params = {
  core: BattleCoreResult;
  props: BattleCombatProps;
  cloneDisabledRef: RefObject<boolean>;
  npcEnchantUntilRef: RefObject<
    Record<"bleed" | "burn" | "poison" | "freeze", number>
  >;
  handleAbilityAreaHit: ReturnType<
    typeof useBattleDamage
  >["handleAbilityAreaHit"];
  onAbilityUsed: (times?: number) => void;
  babidiOnHitRef: RefObject<((target: BabidiTarget) => void) | null>;
  yraFireRef: RefObject<(() => boolean) | null>;
  summonsConfusedUntilRef: RefObject<number>;
  handleDomainExpansionKill: () => void;
  samuelDomainActiveRef: RefObject<boolean>;
};

/** Magias do mago, selos da Yra e as armas do Samurion e do Yvel. */
export function useCombatMagicAndWeapons({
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
}: Params) {
  const {
    battle,
    player,
    setPlayer,
    npc,
    npcData,
    summons,
    setSummons,
    summonAlly,
    freezeActionsUntilRef,
    barrierRef,
    npcBlindRef,
    npcMindRef,
    npcRootedUntilRef,
    rootedSummonsUntilRef,
    playSound,
    allies,
    setAllies,
    samuelWeapon,
    samuelSummoning,
    summonsBleedUntilRef,
    equipYvelWeapon,
    yvelWeapon,
    dropYvelWeapon,
    switchWeapon,
  } = core;
  const {
    npcType,
    battleManaRef,
    training,
    coop,
    isPausedRef,
    refs,
    obstacles,
    isMenuOpen,
  } = props;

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

  return {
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
  };
}
