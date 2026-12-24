import type { InventoryItem } from "@/utils/types/player/inventory";

/** Raios da roda: nove esferas antes do leme (issue #444). */
export const DHARMA_SPHERES_REQUIRED = 9;

export type DharmaDropId = "dharma_sphere" | "dharma_wheel";

/** Peças do Dharma na mochila e se já dá para comprar o pergaminho do Megumi. */
export function countDharmaPieces(items: readonly InventoryItem[]) {
  const count = (id: DharmaDropId) =>
    items
      .filter((item) => item.id === id)
      .reduce((total, item) => total + (item.qty ?? 1), 0);
  const spheres = count("dharma_sphere");
  const wheels = count("dharma_wheel");
  return {
    spheres,
    wheels,
    isComplete: spheres >= DHARMA_SPHERES_REQUIRED && wheels > 0,
  };
}

/**
 * Drop garantido (100%) do Mahoraga: esfera até o jogador ter nove no
 * inventário; depois, o leme. Lê o inventário em vez de um contador próprio
 * porque a regra da issue é "após ter as 9 esferas no inventário" — se o
 * jogador gastar uma, a próxima vitória volta a dar esfera.
 *
 * Decisão para revisar: com as nove esferas e o leme em mãos, não cai mais
 * nada do Dharma (`null`) — evita acumular peça que não serve para nada.
 */
export function getMahoragaDharmaDrop(
  items: readonly InventoryItem[],
): DharmaDropId | null {
  const { spheres, wheels } = countDharmaPieces(items);
  if (spheres < DHARMA_SPHERES_REQUIRED) return "dharma_sphere";
  if (wheels === 0) return "dharma_wheel";
  return null;
}
