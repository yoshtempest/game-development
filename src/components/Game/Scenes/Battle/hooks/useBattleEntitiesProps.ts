import { useMemo } from "react";
import type { ComponentProps } from "react";
import type { BattleEntities } from "@/components/Game/Battle/Entities";

type EntitiesProps = ComponentProps<typeof BattleEntities>;

type Deps = {
  hideMainNpc: boolean;
  npc: EntitiesProps["npc"];
  player: EntitiesProps["player"];
  battle: EntitiesProps["battle"] & {
    cutInEnemie: EntitiesProps["cutInEnemie"];
    npcBleeding: EntitiesProps["npcBleeding"];
  };
  npcType: EntitiesProps["npcType"];
  summons: EntitiesProps["summons"];
  allies: EntitiesProps["allies"];
  coffins: EntitiesProps["coffins"];
  pet: EntitiesProps["pet"];
  TILE_SIZE: EntitiesProps["TILE_SIZE"];
  PLAYER_SIZE: EntitiesProps["PLAYER_SIZE"];
  grabFlipped: EntitiesProps["grabFlipped"];
  isAlfa: EntitiesProps["isAlfa"];
  playerProjectile: EntitiesProps["playerProjectile"];
  killerQueen: EntitiesProps["killerQueen"];
  bombTargets: EntitiesProps["bombTargets"];
  killerQueenSprite: EntitiesProps["killerQueenSprite"];
  bombSprite: EntitiesProps["bombSprite"];
  explosionSprite: EntitiesProps["explosionSprite"];
  extraPunches: EntitiesProps["extraPunches"];
  extraPunchSprite: EntitiesProps["extraPunchSprite"];
  drikaArm: EntitiesProps["weapon"];
  yvelWeapon: EntitiesProps["weapon"];
  yvelFallingWeapons: EntitiesProps["yvelFallingWeapons"];
  yvelThrownWeapon: EntitiesProps["yvelThrownWeapon"];
  sigiloPhase: EntitiesProps["sigiloPhase"];
  vastolordActive: boolean;
  transformationFrame: EntitiesProps["transformationFrame"];
  blinkVisual: EntitiesProps["blinkVisual"];
  lootBags: EntitiesProps["lootBags"];
  npcClass: EntitiesProps["npcClass"];
  ematronClone: EntitiesProps["ematronClone"];
  babidiClones: EntitiesProps["babidiClones"];
  genkiDamaVisual: EntitiesProps["genkiDamaVisual"];
  vastolordLaser: EntitiesProps["vastolordLaser"];
  kamehameha: EntitiesProps["kamehameha"];
  granReyCeroEffect: EntitiesProps["granReyCeroEffect"];
  specialIntroActive: boolean;
  outroExpression: EntitiesProps["outroExpression"];
  npcOutroResult: EntitiesProps["npcOutroResult"];
  hidePlayer: boolean;
  atomicHalo: EntitiesProps["atomicHalo"];
  atomicExplosion: EntitiesProps["atomicExplosion"];
  atomicCuts: EntitiesProps["atomicCuts"];
  atomicFlash: EntitiesProps["atomicFlash"];
  mugetsuSweep: EntitiesProps["mugetsuSweep"];
  mugetsuBlink: EntitiesProps["mugetsuBlink"];
  disintegrating: EntitiesProps["disintegrating"];
  babidiEnergyProjectiles: EntitiesProps["babidiEnergyProjectiles"];
  babidiMissileProjectiles: EntitiesProps["babidiMissileProjectiles"];
  fishingNet: EntitiesProps["fishingNet"];
  laricellVisual: EntitiesProps["laricellVisual"];
  petSkillVisual: EntitiesProps["petSkillVisual"];
  babidiBombDrop: EntitiesProps["babidiBombDrop"];
  babidiAttackVariant: EntitiesProps["babidiAttackVariant"];
  babidiMachineGamaControl: EntitiesProps["babidiMachineGamaControl"];
  babidiToxicFormActive: EntitiesProps["babidiToxicFormActive"];
  babidiShieldSides: EntitiesProps["babidiShieldSides"];
  onBabidiShieldEnd: EntitiesProps["onBabidiShieldEnd"];
  sphere: EntitiesProps["sphere"];
  purpleHole: EntitiesProps["purpleHole"];
  hakai: EntitiesProps["hakai"];
  divergentFistActive: EntitiesProps["divergentFistActive"];
};

/**
 * Monta o objeto de props do `BattleEntities`. O `useMemo` mantém a
 * identidade estável para os filhos pesados; a lógica é pura e recebe tudo
 * por parâmetro.
 */
export function useBattleEntitiesProps(deps: Deps): EntitiesProps {
  const {
    hideMainNpc,
    npc,
    player,
    battle,
    npcType,
    summons,
    allies,
    coffins,
    pet,
    TILE_SIZE,
    PLAYER_SIZE,
    grabFlipped,
    isAlfa,
    playerProjectile,
    killerQueen,
    bombTargets,
    killerQueenSprite,
    bombSprite,
    explosionSprite,
    extraPunches,
    extraPunchSprite,
    drikaArm,
    yvelWeapon,
    yvelThrownWeapon,
    yvelFallingWeapons,
    sigiloPhase,
    vastolordActive,
    transformationFrame,
    blinkVisual,
    lootBags,
    npcClass,
    ematronClone,
    babidiClones,
    genkiDamaVisual,
    vastolordLaser,
    kamehameha,
    granReyCeroEffect,
    specialIntroActive,
    outroExpression,
    npcOutroResult,
    hidePlayer,
    atomicHalo,
    atomicExplosion,
    atomicCuts,
    atomicFlash,
    mugetsuSweep,
    mugetsuBlink,
    disintegrating,
    babidiEnergyProjectiles,
    babidiMissileProjectiles,
    fishingNet,
    laricellVisual,
    petSkillVisual,
    babidiBombDrop,
    babidiAttackVariant,
    babidiMachineGamaControl,
    babidiToxicFormActive,
    babidiShieldSides,
    onBabidiShieldEnd,
    sphere,
    purpleHole,
    hakai,
    divergentFistActive,
  } = deps;

  return useMemo(
    () => ({
      hideMainNpc,
      npc,
      player,
      battle,
      npcType,
      summons,
      allies,
      coffins,
      pet,
      TILE_SIZE,
      PLAYER_SIZE,
      grabFlipped,
      isAlfa,
      playerProjectile,
      killerQueen,
      bombTargets,
      killerQueenSprite,
      bombSprite,
      explosionSprite,
      extraPunches,
      extraPunchSprite,
      weapon: player.character === "drika" ? drikaArm : yvelWeapon,
      yvelThrownWeapon,
    yvelFallingWeapons,
      sigiloPhase: player.character === "drika" ? sigiloPhase : undefined,
      playerForm: vastolordActive ? ("vastolordForm" as const) : undefined,
      transformationFrame,
      blinkVisual,
      lootBags,
      npcClass,
      ematronClone,
      babidiClones,
      genkiDamaVisual,
      vastolordLaser,
      kamehameha,
      granReyCeroEffect,
      cutInEnemie: battle.cutInEnemie,
      npcBleeding: battle.npcBleeding,
      preAtomic: specialIntroActive,
      outroExpression,
      npcOutroResult,
      hidePlayer,
      atomicHalo,
      atomicExplosion,
      atomicCuts,
      atomicFlash,
      mugetsuSweep,
      mugetsuBlink,
      disintegrating,
      babidiEnergyProjectiles,
      babidiMissileProjectiles,
      fishingNet,
      laricellVisual: laricellVisual,
      petSkillVisual,
      babidiBombDrop,
      babidiAttackVariant,
      babidiMachineGamaControl,
      babidiToxicFormActive,
      babidiShieldSides,
      onBabidiShieldEnd,
      sphere,
      purpleHole,
      hakai,
      divergentFistActive,
    }),
    [
      hideMainNpc,
      npc,
      player,
      battle,
      npcType,
      summons,
      allies,
      coffins,
      pet,
      TILE_SIZE,
      PLAYER_SIZE,
      grabFlipped,
      isAlfa,
      playerProjectile,
      killerQueen,
      bombTargets,
      killerQueenSprite,
      bombSprite,
      explosionSprite,
      extraPunches,
      extraPunchSprite,
      drikaArm,
      yvelThrownWeapon,
    yvelFallingWeapons,
      yvelWeapon,
      sigiloPhase,
      vastolordActive,
      transformationFrame,
      blinkVisual,
      lootBags,
      npcClass,
      ematronClone,
      babidiClones,
      genkiDamaVisual,
      vastolordLaser,
      kamehameha,
      granReyCeroEffect,
      specialIntroActive,
      outroExpression,
      npcOutroResult,
      hidePlayer,
      atomicHalo,
      atomicExplosion,
      atomicCuts,
      atomicFlash,
      mugetsuSweep,
      mugetsuBlink,
      disintegrating,
      babidiEnergyProjectiles,
      babidiMissileProjectiles,
      fishingNet,
      laricellVisual,
      petSkillVisual,
      babidiBombDrop,
      babidiAttackVariant,
      babidiMachineGamaControl,
      babidiToxicFormActive,
      babidiShieldSides,
      onBabidiShieldEnd,
      sphere,
      purpleHole,
      hakai,
      divergentFistActive,
    ],
  );
}
