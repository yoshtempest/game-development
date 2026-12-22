import { npcPath } from "@/utils/paths";
import type { BattleOutroResult } from "@/utils/types/battle/outro";

/**
 * NPCs que têm `victory.webp` e `defeat.webp` na própria pasta.
 *
 * É opt-in como o `pushedSprites`: pedir a arte de quem não tem gera um 404 no
 * fim da batalha. Adicione o NPC aqui depois de colocar os dois arquivos.
 */
const NPC_OUTRO_SPRITES: ReadonlySet<NpcType> = new Set<NpcType>(["maugrelo"]);

/** Sprite de vitória ou derrota do NPC; `null` quando ele não tem a arte. */
export function getNpcOutroSprite(
  npcType: string,
  result: BattleOutroResult,
): string | null {
  return (NPC_OUTRO_SPRITES as ReadonlySet<string>).has(npcType)
    ? npcPath(`/${npcType}/${result}.webp`)
    : null;
}
