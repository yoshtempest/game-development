import type { ComponentProps } from "react";
import type { Props as EntitiesProps } from "@/components/Game/Battle/Entities/types";
import type { RemoteBattleVisuals } from "@/components/Game/Battle/RemoteVisuals/types";
import type { ChargeParticles } from "@/components/Game/Battle/Effects/ChargeParticles";
import type { SpecialIntro } from "@/components/Game/Battle/Effects/SpecialIntro";
import type { BabidiMachineGama } from "@/components/Game/Battle/Entities/Babidi/MachineGama";
import type { DamageNumbers } from "@/components/Game/Battle/Effects/DamageNumbers";
import { omitKeys } from "@/utils/omitKeys";

/**
 * Props do `BattleEntities` que pertencem à cena local (NPC, inimigos, loot,
 * layout, callbacks). O resto é o que as habilidades do jogador geram e vai
 * para o outro cliente.
 */
export const LOCAL_SCENE_ENTITY_KEYS = [
  "npc",
  "player",
  "battle",
  "npcType",
  "summons",
  "coffins",
  "lootBags",
  "npcClass",
  "TILE_SIZE",
  "PLAYER_SIZE",
  "isAlfa",
  "killerQueenSprite",
  "onBabidiShieldEnd",
  "hideMainNpc",
  "npcBleeding",
  "purpleHole",
  "npcOutroResult",
] as const;

type ChargeLike = Pick<
  ComponentProps<typeof ChargeParticles>,
  "particles" | "chargeReady" | "isCharging"
>;

type BuildVisualsDeps = {
  battleEntitiesProps: EntitiesProps;
  battle: EntitiesProps["battle"] & {
    playerHP: number;
    playerMaxHp: number;
    damageNumbers: ComponentProps<typeof DamageNumbers>["numbers"];
  };
  killerQueen: EntitiesProps["killerQueen"];
  killerQueenSprite: NonNullable<EntitiesProps["killerQueenSprite"]>;
  npc: { x: number; y: number };
  npcHeight: number;
  specialIntroActive: boolean;
  specialIntroCharacter: ComponentProps<typeof SpecialIntro>["character"];
  specialIntroAbility: ComponentProps<typeof SpecialIntro>["ability"];
  specialIntroForm: ComponentProps<typeof SpecialIntro>["form"];
  domainBurstActive: boolean;
  domainBackgroundActive: boolean;
  domainShattering: boolean;
  domainExpansionArt: string | undefined;
  kokusenActive: boolean;
  kokusenFrame: string | null;
  divergentFistFrame: number | null;
  blackFlashActive: boolean;
  blackFlashVariant: string | null;
  pentagramVisible: boolean;
  selectedArmIcon: string | null;
  charge: ChargeLike;
  babidiMachineGama: ComponentProps<typeof BabidiMachineGama>["machineGama"];
  playerName: string;
  coopActive: boolean;
};

/**
 * Payload publicado para o outro cliente. Só imagem atravessa a rede: dano e
 * regra continuam nos caminhos de cada modo (snapshot/hit no co-op, proxy no
 * PvP).
 */
export function buildRemoteBattleVisuals(
  deps: BuildVisualsDeps,
): RemoteBattleVisuals {
  const {
    battleEntitiesProps,
    battle,
    killerQueen,
    killerQueenSprite,
    npc,
    npcHeight,
    specialIntroActive,
    specialIntroCharacter,
    specialIntroAbility,
    specialIntroForm,
    domainBurstActive,
    domainBackgroundActive,
    domainShattering,
    domainExpansionArt,
    kokusenActive,
    kokusenFrame,
    divergentFistFrame,
    blackFlashActive,
    blackFlashVariant,
    pentagramVisible,
    selectedArmIcon,
    charge,
    babidiMachineGama,
    playerName,
    coopActive,
  } = deps;

  const localPlayerProps = battleEntitiesProps.player;
  const effects = omitKeys(battleEntitiesProps, LOCAL_SCENE_ENTITY_KEYS);

  return {
    entities: {
      ...effects,
      player: {
        x: localPlayerProps.x,
        y: localPlayerProps.y,
        state: localPlayerProps.state,
        battleDirection: localPlayerProps.battleDirection,
        character: localPlayerProps.character,
        grabbedUntil: localPlayerProps.grabbedUntil,
      },
      battle: {
        piercings: battle.piercings,
        isExploding: battle.isExploding,
      },
      killerQueenSrc: killerQueen
        ? killerQueenSprite(killerQueen.sprite)
        : null,
    },
    scene: {
      specialIntro: {
        active: specialIntroActive,
        character: specialIntroCharacter,
        ability: specialIntroAbility ?? null,
        form: specialIntroForm,
      },
      domain: {
        burstActive: domainBurstActive,
        backgroundActive: domainBackgroundActive,
        shattering: domainShattering,
        art: domainExpansionArt ?? null,
      },
      kokusen: { active: kokusenActive, frame: kokusenFrame },
      divergentFistFrame,
      blackFlash: { active: blackFlashActive, variant: blackFlashVariant },
      target: { x: npc.x, y: npc.y, height: npcHeight },
      sigilo: { pentagramVisible, selectedArmIcon },
      charge: {
        particles: charge.particles,
        chargeReady: charge.chargeReady,
        isCharging: charge.isCharging,
      },
      machineGama: babidiMachineGama,
      vitals: {
        hp: battle.playerHP,
        maxHp: battle.playerMaxHp,
        name: playerName,
      },
      damageNumbers: coopActive ? battle.damageNumbers : [],
    },
  };
}
