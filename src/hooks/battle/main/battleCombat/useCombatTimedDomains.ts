import { useSpecialIntro } from "@/hooks/battle/modals/specialIntro/useSpecialIntro";
import { useMuryokushoExpansion } from "@/hooks/battle/player/characters/natsuki/muryokushoExpansion/useMuryokushoExpansion";
import { useHakaiExpansion } from "@/hooks/battle/player/characters/ematron/hakaiExpansion/useHakaiExpansion";
import type { BattleCombatProps } from "@/hooks/battle/main/battleCore/types";
import type { RefObject } from "react";
import type { BattleCoreResult } from "./types";

type Params = {
  core: BattleCoreResult;
  props: BattleCombatProps;
  cloneDisabledRef: RefObject<boolean>;
  startSpecialIntro: ReturnType<typeof useSpecialIntro>["startSpecialIntro"];
};

/** Domínios que duram alguns segundos: Muryōkūsho do Natsuki e Hakai do Ematron. */
export function useCombatTimedDomains({
  core,
  props,
  cloneDisabledRef,
  startSpecialIntro,
}: Params) {
  const {
    player,
    setPlayer,
    npc,
    battle,
    summons,
    setSummons,
    freezeActionsUntilRef,
    playSound,
  } = core;
  const { battleManaRef, refs, isPausedRef, isMenuOpen } = props;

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

  return {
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
  };
}
