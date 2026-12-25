/**
 * Um mundo atrás de um portal da sala do Doofus Rick. O portal leva ao mapa do
 * mundo (`data/scene/newPlaces.ts`); quem mora e luta lá está em
 * `data/scene/worldChiefs.ts` e, na Cidadela, em `data/scene/citadel.ts`.
 */
export type PortalWorld = {
  id: string;
  name: string;
  /** Mapa do mundo. */
  path: string;
  /** Nível do personagem para o portal deixar passar (issue #445). */
  minLevel: number;
  gridX: number;
  gridY: number;
};

/**
 * Os mundos, do mais fácil ao mais difícil. Na sala eles formam três fileiras
 * (y 11, 7 e 3), nas colunas 2, 5, 11 e 14: quanto mais longe da saída, maior o
 * nível. A coluna 8 é o corredor, e o último mundo fica no fim dela, de frente
 * para quem entra.
 */
export const PORTAL_WORLDS = [
  { id: "jibaro", name: "Jibaro", path: "/mundo/jibaro", minLevel: 15, gridX: 2, gridY: 11 },
  { id: "dracula", name: "Dracula", path: "/mundo/dracula", minLevel: 25, gridX: 5, gridY: 11 },
  { id: "jujutsu", name: "Jujutsu", path: "/mundo/jujutsu", minLevel: 35, gridX: 11, gridY: 11 },
  { id: "nanatsu", name: "Nanatsu no Taizai", path: "/mundo/nanatsu", minLevel: 45, gridX: 14, gridY: 11 },
  { id: "harryPotter", name: "Harry Potter", path: "/mundo/harry-potter", minLevel: 50, gridX: 2, gridY: 7 },
  { id: "draconicum", name: "Draconicum Domain", path: "/mundo/dragon", minLevel: 55, gridX: 5, gridY: 7 },
  { id: "jojo", name: "Jojo", path: "/mundo/jojo", minLevel: 65, gridX: 11, gridY: 7 },
  { id: "bleach", name: "Bleach", path: "/mundo/bleach", minLevel: 70, gridX: 14, gridY: 7 },
  { id: "dragonBall", name: "Dragon Ball", path: "/mundo/dragon-ball", minLevel: 75, gridX: 2, gridY: 3 },
  { id: "fate", name: "Fate", path: "/mundo/fate", minLevel: 80, gridX: 5, gridY: 3 },
  { id: "supernatural", name: "Supernatural", path: "/mundo/sobrenatural", minLevel: 85, gridX: 11, gridY: 3 },
  { id: "rickAndMorty", name: "Rick and Morty", path: "/mundo/rick-and-morty", minLevel: 90, gridX: 14, gridY: 3 },
  { id: "transcendent", name: "Plano transcendente", path: "/mundo/transcendente", minLevel: 100, gridX: 8, gridY: 3 },
] as const satisfies readonly PortalWorld[];

export type PortalWorldId = (typeof PORTAL_WORLDS)[number]["id"];

/** Giro de matiz do portal: uma cor por mundo, igualmente separadas. */
export function getPortalHue(index: number): number {
  return (index * 360) / PORTAL_WORLDS.length;
}
