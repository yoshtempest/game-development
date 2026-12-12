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
export const NPC_OUTRO_LINES: Partial<Record<NpcType, OutroLines>> = {
  maugrelo: {
    victory: "5 minutinhos ai para responder, bora bora.",
    defeat: "Moleque.. Agora o Kid vai me pegar, você sabe o quanto eu vou sofrer?",
  },
  maurao: {
    victory: "HAHAHAHAHAA",
    defeat: "Que dor de cabeça...",
  },
  manim: {
    victory: "É problema minha gente",
    defeat: "Tá bom? Tá bom..",
  },
  denis: {
    victory: "Mané é um mané mesmo",
    defeat: "Não acredito que perdi para um mané",
  },
  planetarySisters: {
    victory: "Eu, Ai, Venci, uin",
    defeat: "É.. ai losti, eu defeati..",
  },
  neimito: {
    victory: "Bom dia pessoal, vamo ver ai onde foi que nós paramos.",
    defeat: "Se eu arremessar uma pedra, daqui em Picos, ela chega em Picos?",
  },
  deise: {
    victory: "HAHHAA, eu ganhei do protagonista!",
    defeat: "Se o Denis souber, ele vai me queimar viva..",
  },
  slimita: {
    victory: "Vamos falar sobre a arte pré-cabralina hoje, passei a noite sem dormir preparando esse material!",
    defeat: "O Jailson... Ele precisa de mim..",
  },
  trueVandinha: {
    victory: "Sinta o poder do meu prime, moleque!",
    defeat: "Ai que dor na lombar meu fi...",
  },
  edson: {
    victory: "Essa coca é de noissss",
    defeat: "essa cadela me largou mermo?",
  },
  blackMouth: {
    victory: "HEHEHE, vou vomitar no chão da sala!",
    defeat: "Au au au au au...",
  },
  wandinha: {
    victory: "I'll dance, dance, dance. With my hands, hands!",
    defeat: "Não me toque, seu fracassado!",
  },
  kingGoat: {
    victory: "Eu sou o rei, aquele que governa os bodes, eu sou BODÃO!",
    defeat: "Vou tomar uma, cansei dessa vida já..",
  },
  kingPiu: {
    victory: "Você pinta como eu pinto?",
    defeat: "Mas que belo pinto, hein?",
  },
  friedRice: {
    victory: "Eu evolui, por meio da dor e dor experimentos realizados, EU ME TORNEI UM REI, MUAHAHA!",
    defeat: "Não saciei a fome, eu sou inútil...",
  },
};

export function getNpcOutroLine(
  npcType: string,
  type: "victory" | "defeat",
): string {
  const line = isNpcType(npcType) ? NPC_OUTRO_LINES[npcType]?.[type] : undefined;
  return line ?? (type === "victory" ? "Hmpf. Fraco." : "Impossível...");
}
