import type { CharacterId } from "@/data/characters/list";

/**
 * Personagens com emote/taunt em batalha. A lista é explícita porque o emote
 * só existe para quem tem os sprites `idle2.webp` e `idle3.webp` na pasta
 * `inFight/idle/` (natsuki em `natsuki/inFight/idle/`, marshadow em
 * `marshadow/inFight/default/idle/`): liberar o botão para outro personagem
 * sem esses arquivos renderizaria imagem quebrada (404).
 */
export const EMOTE_CHARACTERS: ReadonlySet<CharacterId> = new Set<CharacterId>(
  ["natsuki", "marshadow", "samurion"],
);

/**
 * Personagens com `movement/sitting.webp`. É a arte da exploração, reaproveitada
 * na batalha (issue #645); incluir alguém aqui exige o arquivo na pasta.
 */
export const SITTING_CHARACTERS: ReadonlySet<CharacterId> =
  new Set<CharacterId>(["babidi", "marshadow", "srGuaxinim", "natsuki"]);

/** Indica se o personagem pode sentar durante a batalha. */
export function canSitInBattle(character: CharacterId): boolean {
  return SITTING_CHARACTERS.has(character);
}

/** Indica se o personagem tem os sprites do emote. */
export function hasEmote(character: CharacterId): boolean {
  return EMOTE_CHARACTERS.has(character);
}
