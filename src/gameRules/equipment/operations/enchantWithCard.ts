import { getEquipmentById } from "@/data/equipment";
import type { CharacterEquipmentData } from "@/data/equipment/storage";
import { NPC_CARDS } from "@/data/npc/cards";
import { getMutableState } from "./getMutableState";

/**
 * Grava uma carta na peça (issue #56). A anterior se perde, e a mesma carta
 * não vale em duas peças do personagem: ela sai da antiga.
 */
export function enchantWithCard(
  allData: Record<string, CharacterEquipmentData>,
  character: CharacterId,
  id: EquipmentId,
  cardNpc: string,
): Record<string, CharacterEquipmentData> | null {
  const item = getEquipmentById(id);
  if (!item || item.slot === "pet" || !NPC_CARDS[cardNpc]) return null;

  const { next, data } = getMutableState(allData, character);
  const others = Object.entries(data.cards ?? {}).filter(
    ([, npc]) => npc !== cardNpc,
  );
  next[character] = {
    ...data,
    cards: { ...Object.fromEntries(others), [id]: cardNpc },
  };
  return next;
}
