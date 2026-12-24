/**
 * Centro horizontal de um NPC no mundo. A caixa do `NPC` tem 1,7 tile e começa
 * 40 px antes do tile, então o centro dela não é o centro do tile: quem se
 * desenha ao lado de um NPC precisa sair daqui para não cair em cima dele.
 */
export function getNpcCenterX(gridX: number, tileSize: number): number {
  return gridX * tileSize - 40 + (tileSize * 1.7) / 2;
}
