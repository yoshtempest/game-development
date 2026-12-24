import { useCallback, useEffect } from "react";
import { getMachineGamaHead } from "@/gameRules/battle/characters/babidi/machineGamaHead";
import { useLatestRef } from "@/hooks/useLatestRef";
import { useSpecialIntro } from "@/hooks/battle/modals/specialIntro/useSpecialIntro";
import { useBattleDamage } from "@/hooks/battle/main/battleDamage/useBattleDamage";
import { useBabidiDomainExpansion } from "@/hooks/battle/player/characters/babidi/domainExpansion/useBabidiDomainExpansion";
import { useMachineGamaLaser } from "@/hooks/battle/player/characters/babidi/machineGamaLaser/useMachineGamaLaser";
import { BabidiDomainConstants } from "@/data/characters/babidi";
import type { BattleCombatProps } from "@/hooks/battle/main/battleCore/types";
import { clearGameInterval, setGameInterval } from "@/utils/gameTicker";
import type { RefObject } from "react";
import type { BattleCoreResult } from "./types";

type Params = {
  core: BattleCoreResult;
  props: BattleCombatProps;
  cloneDisabledRef: RefObject<boolean>;
  startSpecialIntro: ReturnType<typeof useSpecialIntro>["startSpecialIntro"];
  handleAbilityAreaHit: ReturnType<
    typeof useBattleDamage
  >["handleAbilityAreaHit"];
  babidiMissileFireBurstRef: RefObject<
    | ((
        origin: { x: number; y: number },
        count: number,
        spacing: number,
      ) => void)
    | null
  >;
};

/** Expansão de Domínio do Babidi: chegada, controle, laser e explosão do Machine Gama. */
export function useCombatMachineGama({
  core,
  props,
  cloneDisabledRef,
  startSpecialIntro,
  handleAbilityAreaHit,
  babidiMissileFireBurstRef,
}: Params) {
  const {
    battle,
    npc,
    summons,
    giveSummonRewards,
    setSummons,
    player,
    setPlayer,
    machineGamaShieldRef,
    freezeActionsUntilRef,
    playSound,
    machineGamaBreakRef,
    machineGamaHitRef,
    playerClass,
  } = core;
  const { isPausedRef, PLAYER_SIZE, battleManaRef, refs } = props;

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
    const caught = summons.filter((s) => s.hp > 0 && !s.isDying && inRange(s));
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
  const thrustersOn =
    !!player.machineGamaControl && !!player.machineGamaThrusters;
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
  }, [
    babidiDomainActive,
    babidiMissileFireBurstRef,
    isPausedRef,
    machineGamaOriginRef,
    PLAYER_SIZE,
  ]);

  return {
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
  };
}
