import { useCallback } from "react";
import { useSpecialIntro } from "@/hooks/battle/modals/specialIntro/useSpecialIntro";
import { useBattleDamage } from "@/hooks/battle/main/battleDamage/useBattleDamage";
import { getNpcPhaseCount } from "@/data/npc";
import { useMugetsuExpansion } from "@/hooks/battle/player/characters/marshadow/mugetsuExpansion/useMugetsuExpansion";
import { useDomainExpansionBurst } from "@/hooks/battle/utilities/domainExpansionBurst/useDomainExpansionBurst";
import { VASTOLORD_KILL_EXTEND_MS } from "@/hooks/battle/player/characters/marshadow/vastolordForm/useVastolordForm";
import {
  getDomainExpansion,
  getDomainExpansionForm,
} from "@/data/characters/domainExpansions";
import type { BattleCombatProps } from "@/hooks/battle/main/battleCore/types";
import type { RefObject } from "react";
import type { BattleCoreResult } from "./types";

type Params = {
  props: BattleCombatProps;
  core: BattleCoreResult;
  cloneDisabledRef: RefObject<boolean>;
  startSpecialIntro: ReturnType<typeof useSpecialIntro>["startSpecialIntro"];
  handleDomainBurst: ReturnType<typeof useBattleDamage>["handleDomainBurst"];
};

/** Mugetsu e o burst: as Expansões de Domínio que matam ou ferem a arena de uma vez. */
export function useCombatDomains({
  props,
  core,
  cloneDisabledRef,
  startSpecialIntro,
  handleDomainBurst,
}: Params) {
  const {
    vastolordActive,
    extendVastolordRef,
    npcType,
    onNpcDeathRef,
    isAlfa,
    refs,
    isPausedRef,
    isMenuOpen,
  } = props;
  const {
    addVastolordLaserChargeRef,
    battle,
    npcData,
    npcPhaseRef,
    npc,
    player,
    setPlayer,
    summons,
    setSummons,
    giveSummonRewards,
    freezeActionsUntilRef,
    playSound,
    samuelWeapon,
  } = core;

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

  return {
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
  };
}
