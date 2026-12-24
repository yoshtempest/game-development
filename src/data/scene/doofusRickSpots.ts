type Spot = { gridX: number; gridY: number };

/** Pontos onde o Doofus Rick pode estar a cada visita, por local. */
export const DOOFUS_RICK_SPOTS = {
  /**
   * Só o pátio de baixo (y=8..13) é alcançável — o de cima fica atrás da
   * parede da linha 5 —, e os pontos evitam as rochas (y=10), o tile do Rick
   * Prime e o corredor spawn → porta (x=7).
   */
  jomasioEntrance: [
    { gridX: 2, gridY: 13 },
    { gridX: 5, gridY: 11 },
    { gridX: 11, gridY: 12 },
    { gridX: 12, gridY: 8 },
    { gridX: 14, gridY: 13 },
    { gridX: 15, gridY: 11 },
  ],
  /**
   * A entrada do colégio sai do mapa depois do capítulo 1; na quadra ele
   * continua ao alcance de quem volta mais forte para os outros portais.
   * Todo ponto precisa de volta livre: o jogador contorna o Rick até o portal.
   */
  footballCourt: [
    { gridX: 6, gridY: 9 },
    { gridX: 14, gridY: 9 },
    { gridX: 13, gridY: 3 },
  ],
} as const satisfies Record<string, readonly Spot[]>;
