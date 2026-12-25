import { BlinkAfterimage } from "@/components/Game/Battle/Effects/Natsuki/BlinkAfterimage";
import { DomainExpansionEffects } from "@/components/Game/Battle/Effects/Domain/DomainExpansion";
import { AtomicEffects } from "@/components/Game/Battle/Effects/Marshadow/Atomic";
import { MugetsuDisintegration } from "@/components/Game/Battle/Effects/Marshadow/MugetsuDisintegration";
import { BabidiMachineGama } from "./Babidi/MachineGama";
import { EmatronClone } from "./Ematron/Clone";
import { GenkiDama } from "./Ematron/GenkiDama";
import { MachineGamaLaser } from "./Babidi/MachineGamaLaser";
import { Kamehameha } from "./Ematron/Kamehameha";
import { MageEffects } from "./Mage";
import { GranReyCero } from "./Marshadow/GranReyCero";
import { ThrownWeapon } from "./Yvel/ThrownWeapon";
import { VastolordLaser } from "./Marshadow/VastolordLaser";
import { GutsSlashes } from "./Samurion";
import { SamuelWeaponEffects } from "./Samurion/WeaponSkillEffects";
import { EscanorSun } from "./Samurion/EscanorSun";
import { YraEffects } from "./Yra";
import { AirBubble } from "./srGuaxinim/AirBubble";
import { StrayCat } from "./srGuaxinim/StrayCat";
import { BombKart } from "./srGuaxinim/BombKart";
import { KartDomainConstants } from "@/data/characters/srGuaxinim/kartDomain";
import type { BattleEntitiesProps } from "./types";

type Props = BattleEntitiesProps & {
  battleScaleX: number;
  battleScaleY: number;
  bossSizeMultiplier: number;
};

/** Efeitos visuais de habilidades por personagem (atomic, mugetsu, clones...). */
export function BattleCharacterEffects({
  npcType,
  player,
  TILE_SIZE,
  PLAYER_SIZE,
  battleScaleX,
  battleScaleY,
  bossSizeMultiplier,
  atomicExplosion = null,
  atomicCuts = [],
  mugetsuSweep = null,
  disintegrating = [],
  blinkVisual = null,
  ematronClone = null,
  genkiDamaVisual = null,
  vastolordLaser = null,
  kamehameha = null,
  machineGamaLaser = null,
  granReyCeroEffect = null,
  bombKartVisual = null,
  airBubbleVisual = null,
  strayCatVisual = null,
  domainKarts = [],
  babidiMachineGama = null,
  yvelThrownWeapon = null,
  yvelFallingWeapons = [],
  mageVisual,
  yraVisual,
  gutsSlashes,
  samuelWeaponVisual,
  escanorSun,
  npc,
}: Props) {
  return (
    <>
      <AtomicEffects
        explosion={atomicExplosion}
        cuts={atomicCuts}
        TILE_SIZE={TILE_SIZE}
        mainNpcType={npcType}
        bossSizeMultiplier={bossSizeMultiplier}
      />

      {mugetsuSweep && (
        <DomainExpansionEffects
          sweep={mugetsuSweep}
          battleScaleX={battleScaleX}
          battleScaleY={battleScaleY}
        />
      )}

      {disintegrating.length > 0 && (
        <MugetsuDisintegration
          targets={disintegrating}
          sweep={mugetsuSweep}
          TILE_SIZE={TILE_SIZE}
        />
      )}

      {blinkVisual && player.character === "natsuki" && (
        <BlinkAfterimage
          visual={blinkVisual}
          PLAYER_SIZE={PLAYER_SIZE}
          character={player.character}
        />
      )}

      {ematronClone && player.character === "ematron" && (
        <EmatronClone clone={ematronClone} PLAYER_SIZE={PLAYER_SIZE} />
      )}

      {genkiDamaVisual && player.character === "ematron" && (
        <GenkiDama
          visual={genkiDamaVisual}
          battleScaleX={battleScaleX}
          battleScaleY={battleScaleY}
        />
      )}

      {vastolordLaser && player.character === "marshadow" && (
        <VastolordLaser
          beam={vastolordLaser}
          PLAYER_SIZE={PLAYER_SIZE}
          battleScaleX={battleScaleX}
          battleScaleY={battleScaleY}
        />
      )}

      {machineGamaLaser && player.character === "babidi" && (
        <MachineGamaLaser
          beam={machineGamaLaser}
          battleScaleX={battleScaleX}
          battleScaleY={battleScaleY}
        />
      )}

      {kamehameha && player.character === "ematron" && (
        <Kamehameha
          effect={kamehameha}
          battleScaleX={battleScaleX}
          battleScaleY={battleScaleY}
        />
      )}

      {bombKartVisual && (
        <BombKart
          kart={bombKartVisual}
          battleScaleX={battleScaleX}
          battleScaleY={battleScaleY}
        />
      )}
      {airBubbleVisual && (
        <AirBubble
          bubble={airBubbleVisual}
          battleScaleX={battleScaleX}
          battleScaleY={battleScaleY}
        />
      )}
      {strayCatVisual && (
        <StrayCat
          cast={strayCatVisual}
          battleScaleX={battleScaleX}
          battleScaleY={battleScaleY}
        />
      )}
      {domainKarts.map((kart) => (
        <BombKart
          key={kart.id}
          kart={kart}
          explosionRadius={KartDomainConstants.EXPLOSION_RADIUS_PX}
          battleScaleX={battleScaleX}
          battleScaleY={battleScaleY}
        />
      ))}
      <BabidiMachineGama
        machineGama={babidiMachineGama}
        PLAYER_SIZE={PLAYER_SIZE}
        battleScaleX={battleScaleX}
        battleScaleY={battleScaleY}
      />

      {yvelFallingWeapons.map((item) => (
        <ThrownWeapon
          key={item.id}
          thrown={item}
          PLAYER_SIZE={PLAYER_SIZE}
          battleScaleX={battleScaleX}
          battleScaleY={battleScaleY}
        />
      ))}

      {yvelThrownWeapon && (
        <ThrownWeapon
          thrown={yvelThrownWeapon}
          PLAYER_SIZE={PLAYER_SIZE}
          battleScaleX={battleScaleX}
          battleScaleY={battleScaleY}
        />
      )}

      {mageVisual && (
        <MageEffects
          visual={mageVisual}
          npc={npc}
          battleScaleX={battleScaleX}
          battleScaleY={battleScaleY}
        />
      )}

      {yraVisual && (
        <YraEffects
          visual={yraVisual}
          PLAYER_SIZE={PLAYER_SIZE}
          battleScaleX={battleScaleX}
          battleScaleY={battleScaleY}
        />
      )}

      {samuelWeaponVisual && (
        <SamuelWeaponEffects
          visual={samuelWeaponVisual}
          battleScaleX={battleScaleX}
          battleScaleY={battleScaleY}
        />
      )}

      {gutsSlashes && (
        <GutsSlashes
          slashes={gutsSlashes}
          battleScaleX={battleScaleX}
          battleScaleY={battleScaleY}
        />
      )}

      {escanorSun && (
        <EscanorSun
          sun={escanorSun}
          PLAYER_SIZE={PLAYER_SIZE}
          battleScaleX={battleScaleX}
          battleScaleY={battleScaleY}
        />
      )}

      {granReyCeroEffect && player.character === "marshadow" && (
        <GranReyCero
          tipX={granReyCeroEffect.tipX}
          tipY={granReyCeroEffect.tipY}
          dirX={granReyCeroEffect.dirX}
          fading={granReyCeroEffect.fading}
          PLAYER_SIZE={PLAYER_SIZE}
          battleScaleX={battleScaleX}
          battleScaleY={battleScaleY}
        />
      )}
    </>
  );
}
