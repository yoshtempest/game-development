import { makeCard } from "./shared";
import type { NpcCard } from "./shared";

/** Cartas common separadas da tabela principal. */
export const commonCards: Record<string, NpcCard> = {
  hungryDeath: makeCard(
    "hungryDeath",
    "Carta de Morto de Fome",
    "common",
    "Ele não quer seu sangue. Ele quer seu lanche.",
    "1000000001",
    { coins: 50, stats: { resistance: 1, strength: 1 } },
  ),
  rice: makeCard(
    "rice",
    "Carta de Bolinho de Arroz",
    "common",
    "Não é food. É um estilo de vida.",
    "1000000002",
    { coins: 50, stats: { resistance: 1, technique: 1 } },
  ),
  hungryDog: makeCard(
    "hungryDog",
    "Carta de Cachorro Faminto",
    "common",
    "Só queria um osso. Recebeu um soco.",
    "1000000003",
    { coins: 50, stats: { strength: 2 } },
  ),
  hungryFish: makeCard(
    "hungryFish",
    "Carta de Peixe Faminto",
    "common",
    "Tão fraco que morre afogado.",
    "1000000004",
    { coins: 50, stats: { resistance: 2 } },
  ),
  hungryCow: makeCard(
    "hungryCow",
    "Carta de Vaca Faminta",
    "common",
    "Moo? Mais como... morreu.",
    "1000000005",
    { coins: 75, stats: { resistance: 2, strength: 1 } },
  ),
  hungryPig: makeCard(
    "hungryPig",
    "Carta de Porco Faminto",
    "common",
    "Não era da china. Era do bairro.",
    "1000000006",
    { coins: 75, stats: { strength: 1, armor: 1 } },
  ),
  figurantOfBaalCult: makeCard(
    "figurantOfBaalCult",
    "Carta de Figurante do Culto de Baal",
    "common",
    "Nem sabia que era culto. Achava que era clube de leitura.",
    "1000000007",
    { coins: 75, stats: { technique: 2 } },
  ),
  figurantOfMobyDickCult: makeCard(
    "figurantOfMobyDickCult",
    "Carta de Figurante do Culto de Moby Dick",
    "common",
    "Estava aqui só pelo churrasco.",
    "1000000008",
    { coins: 75, stats: { resistance: 1, strength: 1, armor: 1 } },
  ),
  figurantOfDragonKingCult: makeCard(
    "figurantOfDragonKingCult",
    "Carta de Figurante do Culto do Rei Dragão",
    "common",
    "Acreditou que era cosplay. Foi tarde demais.",
    "1000000009",
    { coins: 100, stats: { resistance: 2, strength: 1, technique: 1 } },
  ),
};
