import { professionBadgePath } from "@/utils/paths";

import type { ProfessionId } from "@/utils/types/player/profession";

/**
 *
 * Fonte única do caminho: nem todo `ProfessionId` tem arquivo homônimo
 * (`lumberjack` reaproveita o badge do agricultor, `bodyBuilder` tem
 * capitalização própria no disco), então o caminho nunca pode ser derivado
 * por template a partir do id.
 */
export const PROFESSION_BADGES: Record<ProfessionId, string> = {
  alchemist: professionBadgePath("alchemist.webp"),
  farmer: professionBadgePath("farmer.webp"),
  fisher: professionBadgePath("fisher.webp"),
  butcher: professionBadgePath("butcher.webp"),
  lumberjack: professionBadgePath("farmer.webp"),
  chef: professionBadgePath("chef.webp"),
  bodyBuilder: professionBadgePath("bodyBuilder.webp"),
  mechanic: professionBadgePath("mechanic.webp"),
  miner: professionBadgePath("miner.webp"),
};

export function getProfessionBadge(profession: ProfessionId): string {
  return PROFESSION_BADGES[profession];
}
