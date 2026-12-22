import type { YvelSprite } from "@/data/characters/yvel/yvelSprites";

/**
 * Encaixe de uma arma num sprite do Yvel.
 *
 * Tudo é relativo ao sprite, então o encaixe vale para qualquer tamanho de
 * tela; e tudo é medido com o Yvel virado para a direita — o espelhamento do
 * personagem leva a arma junto.
 */
export type WeaponPlacement = {
  /** Onde a empunhadura fica, em % da largura do sprite (0 = esquerda). */
  x: number;
  /** Onde a empunhadura fica, em % da altura do sprite (0 = topo). */
  y: number;
  /** Para onde a ponta aponta, em graus: 0 = frente, -90 = cima, 90 = baixo. */
  rotation: number;
  /**
   * Multiplicador do tamanho da arma. Compensa sprites em que o corpo ocupa
   * mais ou menos da imagem (agachado, voadora), para a arma não mudar de
   * tamanho entre uma pose e outra.
   */
  scale: number;
  /** Desenha atrás do corpo (mão de trás). */
  behind?: boolean;
};

/**
 * Uma lista por sprite: a posição `n` é da peça `n` da arma. Arma comum tem
 * uma peça; arma dupla tem duas, uma para cada mão.
 */
export type YvelWeaponPlacements = Record<
  YvelSprite,
  readonly WeaponPlacement[]
>;
