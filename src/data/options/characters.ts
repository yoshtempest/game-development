import type { CharacterOption } from "@/utils/types/player/character";
import type { CharacterId } from "@/data/characters/list";

/** `selectable: false` = desbloqueado na história (`CHAR_UNLOCK_FLAGS`). */
export const CHARACTERS: CharacterOption[] = [
  { name: "Marshadow", image: "marshadow", selectable: true },
  { name: "Drika", image: "drika", selectable: true },
  { name: "Samurion", image: "samurion", selectable: false },
  { name: "Sr. Guaxinim", image: "srGuaxinim", selectable: false },
  { name: "Ematron", image: "ematron", selectable: false },
  { name: "Laricell", image: "laricell", selectable: false },
  { name: "Y.R.A", image: "yra", selectable: false },
  { name: "Camy Kaze", image: "camyKaze", selectable: false },
  { name: "Yvel", image: "yvel", selectable: false },
  { name: "Babidi n.º 78==Dζ3", image: "babidi", selectable: false },
  { name: "Natsuki", image: "natsuki", selectable: false },
  { name: "Levi", image: "levi", selectable: false },
];

export function getCharacterName(id: CharacterId): string {
  return CHARACTERS.find((c) => c.image === id)?.name ?? id;
}
