import { CHARACTERS } from "@/data/options/characters";

const CHARACTER_NAME_MAP = Object.fromEntries(
  CHARACTERS.map((c) => [c.image, c.name]),
);

/** O replay guarda o id da imagem; a UI precisa do nome do personagem. */
export function getPlayerDisplayName(characterId: string): string {
  return CHARACTER_NAME_MAP[characterId] ?? characterId;
}

/** Data e hora separadas para manter o cartão com duas linhas de metadados. */
export function formatReplayDate(dateValue: string) {
  const date = new Date(dateValue);
  return {
    dateStr: date.toLocaleDateString("pt-BR"),
    timeStr: date.toLocaleTimeString("pt-BR", {
      hour: "2-digit",
      minute: "2-digit",
    }),
  };
}
