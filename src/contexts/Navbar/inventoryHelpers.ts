import { ITEMS } from "@/data/items";
import { itemPath } from "@/utils/paths";

export type ToastPayload = {
  icon: string;
  text: string;
};

/** Toast de item coletado; `null` quando o item não tem dados. */
export function buildPickupToast(
  id: ItemId,
  qty: number,
): ToastPayload | null {
  const itemData = ITEMS[id];
  if (!itemData) return null;
  return {
    icon: itemData.image ?? itemPath(`${id}.webp`),
    text: `Você pegou ${itemData.name}${qty > 1 ? ` x${qty}` : ""}!`,
  };
}

/** Toast de item entregue a um NPC; `null` quando o item não tem dados. */
export function buildGiveItemToast(
  id: ItemId,
  npcName: string,
): ToastPayload | null {
  const itemData = ITEMS[id];
  if (!itemData) return null;
  return {
    icon: itemData.image ?? itemPath(`${id}.webp`),
    text: `Você entregou ${itemData.name} para ${npcName}.`,
  };
}

/**
 * Toast de item entregue pelo NPC: prioriza a imagem do NPC, cai para a do
 * item e por fim no caminho padrão.
 */
export function buildNpcGiveItemToast(
  itemId: ItemId,
  npcName: string,
  npcImage?: string,
): ToastPayload | null {
  const itemData = ITEMS[itemId];
  if (!itemData) return null;
  return {
    icon: npcImage ?? itemData.image ?? itemPath(`${itemId}.webp`),
    text: `${npcName} lhe entregou ${itemData.name}.`,
  };
}
