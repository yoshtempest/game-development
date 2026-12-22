import type { YvelWeapon } from "@/data/characters/yvel/yvelWeapons";
import { npcPath, playerPath } from "@/utils/paths";

/** Uma peça da arma: a arma dupla recorta a mesma arte em duas. */
export type WeaponPiece = {
  /** Ponto da arte que fica na mão, em % da imagem (já espelhada). */
  grip: { x: number; y: number };
  /**
   * Para onde a ponta aponta na arte, em graus (0 = direita, 90 = baixo). É
   * descontado na hora de desenhar, para `rotation` significar a mesma coisa
   * em todas as armas.
   */
  angle: number;
  /** Recorte da peça dentro da arte (`clip-path`). Ausente = imagem inteira. */
  clip?: string;
};

export type WeaponArt = {
  src: string;
  /** Largura / altura da imagem. */
  aspect: number;
  /** Espelha a arte na horizontal (as que foram desenhadas para a esquerda). */
  flip?: boolean;
  /** Maior lado da arma, em fração da altura do Yvel em pé. */
  size: number;
  pieces: readonly WeaponPiece[];
};

/**
 * Arte de cada arma. Reaproveita as imagens que já existem no jogo: as do
 * próprio Yvel, as do Samurion (machado, espadão, martelo) e as da Drika.
 */
export const YVEL_WEAPON_ART: Record<YvelWeapon, WeaponArt> = {
  withDoubleSwords: {
    src: npcPath("/characters/yvel/inFight/arms/doubleSwords.webp"),
    aspect: 357 / 238,
    size: 0.62,
    pieces: [
      {
        grip: { x: 47, y: 15 },
        angle: 47,
        clip: "polygon(26% 0%, 100% 0%, 100% 100%, 74% 100%, 33% 29%)",
      },
      {
        grip: { x: 6, y: 15 },
        angle: 47,
        clip: "polygon(0% 0%, 26% 0%, 33% 29%, 74% 100%, 0% 100%)",
      },
    ],
  },
  withLongSword: {
    src: playerPath("/samurion/inFight/arms/longSword.webp"),
    aspect: 600 / 400,
    flip: true,
    size: 1.1,
    pieces: [{ grip: { x: 11, y: 11 }, angle: 33 }],
  },
  withAngelBlades: {
    src: playerPath("/drika/inFight/arms/blades.webp"),
    aspect: 497 / 533,
    size: 0.9,
    pieces: [
      {
        grip: { x: 17, y: 85 },
        angle: -58,
        clip: "polygon(1% 92%, 66% -3%, 80% 5%, 15% 100%, 1% 100%)",
      },
      {
        grip: { x: 38, y: 14 },
        angle: 57,
        clip: "polygon(23% 6%, 37% 0%, 100% 90%, 100% 100%, 91% 100%)",
      },
    ],
  },
  withPocketKnife: {
    src: npcPath("/characters/yvel/inFight/arms/pocketKnife.webp"),
    aspect: 405 / 303,
    size: 0.3,
    pieces: [
      {
        grip: { x: 80, y: 45 },
        angle: -160,
        clip: "polygon(22% 0%, 100% 0%, 100% 100%, 80% 100%, 68% 62%)",
      },
      {
        grip: { x: 20, y: 45 },
        angle: 20,
        clip: "polygon(0% 0%, 22% 0%, 68% 62%, 80% 100%, 0% 100%)",
      },
    ],
  },
  withKnife: {
    src: playerPath("/drika/inFight/arms/knife.webp"),
    aspect: 400 / 400,
    flip: true,
    size: 0.34,
    pieces: [{ grip: { x: 17, y: 80 }, angle: -49 }],
  },
  withKunais: {
    src: npcPath("/characters/yvel/inFight/arms/kunais.webp"),
    aspect: 164 / 266,
    size: 0.24,
    pieces: [{ grip: { x: 50, y: 80 }, angle: -90 }],
  },
  withAxe: {
    src: playerPath("/samurion/inFight/arms/axe.webp"),
    aspect: 300 / 450,
    flip: true,
    size: 0.95,
    pieces: [{ grip: { x: 47, y: 68 }, angle: -90 }],
  },
  withHammer: {
    src: playerPath("/samurion/inFight/arms/hammer.webp"),
    aspect: 300 / 450,
    size: 0.85,
    pieces: [{ grip: { x: 50, y: 72 }, angle: -90 }],
  },
  withScythe: {
    src: playerPath("/drika/inFight/arms/scythe.webp"),
    aspect: 250 / 349,
    flip: true,
    size: 1.05,
    pieces: [{ grip: { x: 62, y: 64 }, angle: -111 }],
  },
  withSpear: {
    src: npcPath("/characters/yvel/inFight/arms/spear.webp"),
    aspect: 692 / 125,
    size: 1.25,
    pieces: [{ grip: { x: 38, y: 50 }, angle: 0 }],
  },
  withStaff: {
    src: npcPath("/characters/yvel/inFight/arms/staff.webp"),
    aspect: 98 / 223,
    size: 1,
    pieces: [{ grip: { x: 48, y: 45 }, angle: -90 }],
  },
  withPistol: {
    src: npcPath("/characters/yvel/inFight/arms/pistol.webp"),
    aspect: 303 / 152,
    size: 0.24,
    pieces: [{ grip: { x: 12, y: 70 }, angle: 0 }],
  },
  withColt: {
    src: playerPath("/drika/inFight/arms/pistol.webp"),
    aspect: 447 / 447,
    flip: true,
    size: 0.3,
    pieces: [{ grip: { x: 15, y: 18 }, angle: 53 }],
  },
  withSniper: {
    src: npcPath("/characters/yvel/inFight/arms/sniper.webp"),
    aspect: 569 / 149,
    size: 0.8,
    pieces: [{ grip: { x: 27, y: 45 }, angle: 0 }],
  },
  withBow: {
    src: npcPath("/characters/yvel/inFight/arms/bow.webp"),
    aspect: 60 / 217,
    flip: true,
    size: 0.8,
    pieces: [{ grip: { x: 68, y: 50 }, angle: 0 }],
  },
};
