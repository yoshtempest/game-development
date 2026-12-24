import type { CharacterId } from "@/data/characters/list";
import type { DamageKind } from "@/utils/types/battle/damageKind";
import type { NewPlayerStatus } from "@/utils/types/battle/status";

/** Como o "Eu" usa cada habilidade. Todas avisam antes, para dar tempo de reagir. */
type MirrorMoveEffect =
  /** Um disparo por sprite, em sequência. */
  | { kind: "shots"; sprites: readonly string[] }
  /** Some e reaparece batendo pelas costas. */
  | { kind: "behind"; multiplier: number }
  /** Explosão em volta dele: quem se afastar no aviso escapa. */
  | { kind: "blast"; radius: number; multiplier: number }
  /** Prende ou atrapalha quem estiver perto. */
  | { kind: "curse"; radius: number; status: NewPlayerStatus };

export type MirrorMove = {
  /** Id em `CHARACTER_ACTIVE_ABILITIES`: é de lá que sai o nome anunciado. */
  abilityId: string;
  damageType?: DamageKind;
} & MirrorMoveEffect;

/**
 * Habilidades que a cópia do multiverso usa, por personagem copiado (issue
 * #669). São as do próprio personagem, traduzidas para o que um NPC sabe fazer:
 * os hooks do jogador dependem da energia e dos botões dele.
 */
export const MIRROR_MOVES: Record<CharacterId, readonly MirrorMove[]> = {
  marshadow: [
    {
      abilityId: "iAmAtomic",
      kind: "blast",
      radius: 260,
      multiplier: 2,
      damageType: "magical",
    },
    { abilityId: "granReyCero", kind: "behind", multiplier: 1.4 },
  ],
  drika: [
    { abilityId: "sigilo", kind: "curse", radius: 200, status: "burn" },
    {
      abilityId: "domainBurst",
      kind: "blast",
      radius: 230,
      multiplier: 1.8,
      damageType: "magical",
    },
  ],
  yvel: [
    {
      abilityId: "throwWeapon",
      kind: "shots",
      sprites: ["spear", "knife", "staff"],
    },
    {
      abilityId: "unlimitedBladeWorks",
      kind: "blast",
      radius: 240,
      multiplier: 1.8,
    },
  ],
  samurion: [
    {
      abilityId: "cruelSun",
      kind: "shots",
      sprites: ["fireball"],
      damageType: "magical",
    },
    { abilityId: "eclipse", kind: "blast", radius: 240, multiplier: 2 },
  ],
  srGuaxinim: [
    { abilityId: "killerQueen", kind: "blast", radius: 200, multiplier: 1.8 },
    { abilityId: "bombKart", kind: "behind", multiplier: 1.4 },
    { abilityId: "airBubble", kind: "blast", radius: 170, multiplier: 1.6 },
  ],
  yra: [
    {
      abilityId: "yraBlades",
      kind: "shots",
      sprites: ["waterBlade", "waterBlade", "waterBlade"],
      damageType: "magical",
    },
    { abilityId: "yraCage", kind: "curse", radius: 220, status: "paralyze" },
    {
      abilityId: "yraVortex",
      kind: "blast",
      radius: 200,
      multiplier: 1.6,
      damageType: "magical",
    },
  ],
  babidi: [
    { abilityId: "fishingNet", kind: "curse", radius: 220, status: "paralyze" },
    {
      abilityId: "dimensionalPortal",
      kind: "behind",
      multiplier: 1.4,
      damageType: "magical",
    },
  ],
  natsuki: [
    {
      abilityId: "blueSphere",
      kind: "shots",
      sprites: ["blueSphere"],
      damageType: "magical",
    },
    { abilityId: "blink", kind: "behind", multiplier: 1.4 },
    {
      abilityId: "redSphere",
      kind: "shots",
      sprites: ["redSphere"],
      damageType: "magical",
    },
  ],
  laricell: [
    { abilityId: "smokeBomb", kind: "curse", radius: 230, status: "blind" },
    {
      abilityId: "vampireBite",
      kind: "behind",
      multiplier: 1.4,
      damageType: "magical",
    },
  ],
  camyKaze: [
    {
      abilityId: "domainBurst",
      kind: "blast",
      radius: 240,
      multiplier: 1.9,
      damageType: "magical",
    },
  ],
  ematron: [
    {
      abilityId: "kamehameha",
      kind: "shots",
      sprites: ["energyAttack", "energyAttack"],
      damageType: "magical",
    },
    {
      abilityId: "genkiDama",
      kind: "shots",
      sprites: ["genkiDama"],
      damageType: "magical",
    },
  ],
  levi: [
    {
      abilityId: "domainBurst",
      kind: "blast",
      radius: 240,
      multiplier: 1.9,
      damageType: "magical",
    },
  ],
};
