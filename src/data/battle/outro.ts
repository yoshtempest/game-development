import { isNpcType } from "@/data/npc/npc";

type OutroLines = {
  victory: string;
  defeat: string;
};

export const OUTRO_LINES: Record<string, OutroLines> = {
  marshadow: {
    victory: "E vai tomando!",
    defeat: "Não aconteceu nada...",
  },
  babidi: {
    victory: "Éeeeee! Toma essa, seu f#dido!",
    defeat: "Wubba lubba dub dub!",
  },
  camyKaze: {
    victory: "Eu te matei!",
    defeat: "PQP!!",
  },
  ematron: {
    victory: "Você não passa de um fracassado.",
    defeat: "...",
  },
  yvel: {
    victory: "Viva a Mazim!!!",
    defeat: "Me ajude Mazim!",
  },
  laricell: {
    victory: "Booya!",
    defeat: "Game Over.",
  },
  samurion: {
    victory: "Ha! Ha! Eu tinha um dente.",
    defeat: "Nem doeu!",
  },
  srGuaxinim: {
    victory: "Stand, farmar aura!",
    defeat: "Killer Queen, bites the dust!",
  },
  natsuki: {
    victory: "Yowai Mo",
    defeat: "Gomen Yamanai...",
  },
  drika: {
    victory: "Ebaa!",
    defeat: "Que ódio!",
  },
  levi: {
    victory: "Morre, praga",
    defeat: "...",
  },
};

export function getOutroLine(
  character: string,
  type: "victory" | "defeat",
): string {
  return (
    OUTRO_LINES[character]?.[type] ??
    (type === "victory" ? "Vitória!" : "Derrota...")
  );
}

/**
 * Falas do NPC na fase de outro dele, do ponto de vista do próprio NPC.
 *
 * Vazio de propósito: a apresentação do NPC existe para todos os alfas/bosses,
 * mas as falas específicas ainda não foram escritas. Quem for preenchendo entra
 * aqui por `NpcType`; o fallback genérico mantém a fase visível para qualquer
 * criatura e o compilador não obriga cada NPC a ter texto (o universo é grande
 * demais para travar o build por causa de uma fala).
 */
export const NPC_OUTRO_LINES: Partial<Record<NpcType, OutroLines>> = {};

export function getNpcOutroLine(
  npcType: string,
  type: "victory" | "defeat",
): string {
  const line = isNpcType(npcType) ? NPC_OUTRO_LINES[npcType]?.[type] : undefined;
  return line ?? (type === "victory" ? "Hmpf. Fraco." : "Impossível...");
}
