import { battleQuest } from "../battleQuest";
import { npcPath } from "@/utils/paths";

export const battleQuests1 = {
  x1_jhowsimar: battleQuest(
    "Vem pro fight",
    npcPath("/jhowsimar/right.webp"),
    "Tire o X1 com Jhow Simar para ganhar seu bolsa delicia",
    250,
  ),
  x1_crocodile: battleQuest(
    "Você não é peixe para mim",
    npcPath("/crocodile/default.webp"),
    "Tu não é peixe",
    250,
  ),
  x1_elit_crocodile: battleQuest(
    "Você não é peixe para mim",
    npcPath("/elitCrocodile/default.webp"),
    "Tu não é peixe",
    500,
  ),
  x1_muy_macho: battleQuest(
    "Eu era valente, macho",
    npcPath("/muyMacho/default.webp"),
    "E muito macho",
    500,
  ),
  x1_fischer: battleQuest(
    "Esses peixes são meus",
    npcPath("/fischer/default.webp"),
    "Essa zona aqui é minha, suma",
    250,
  ),
  x1_hungry: battleQuest(
    "Larga meu almoço!",
    npcPath("/hungryDeath/right.webp"),
    "Não deixe o morto de fome comer o mouse",
    100,
  ),
  x1_hungry_dog: battleQuest(
    "Hmmm, canela deliciosa",
    npcPath("/hungryDog/walk.webp"),
    "Que canela saborosa",
    100,
  ),
  x1_hungry_fish: battleQuest(
    "Poluição tá no ponto",
    npcPath("/hungryFish/walk.webp"),
    "Rapaz, essa poluição tá me matando",
    100,
  ),
  x1_hungry_pig: battleQuest(
    "Era para me engordarem antes de matar...",
    npcPath("/hungryPig/walk.webp"),
    "Hoje eu tô só o osso",
    100,
  ),
  x1_deise: battleQuest(
    "Tá achando que é quem? o Protagonista?",
    npcPath("/deise/right.webp"),
    "Quebre a expansão de domínio incompleta de Deise",
    1000,
  ),
  x1_lupita: battleQuest(
    "Hoof, Ruf",
    npcPath("/lupita/default.webp"),
    "Você não faz parte da minha alcateia!",
    1000,
  ),
  x1_vandinha: battleQuest(
    "Você bateu nos meus meninos!",
    npcPath("/vandinhaFragment/right.webp"),
    "Sobreviva a luta com um fragmento contendo 1% do poder de Vandinha",
    500,
  ),
  x1_natsuki_dog: battleQuest(
    "Duque",
    npcPath("/duque/default.webp"),
    "Estive observando a luta esse tempo todo, esperando minha vez",
    1000,
  ),
  x1_tim: battleQuest(
    "Carne nova no pedaço",
    npcPath("/tim/right.webp"),
    "Todo dia entra humano e sai picanha",
    1000,
  ),
  x1_baiano: battleQuest(
    "Sinta o meu suor másculo",
    npcPath("/baiano/right.webp"),
    "Absorva os esteróides",
    500,
  ),
  x1_spirit_motocycler: battleQuest(
    "JUAN DERSON, O CAMINHÃO",
    npcPath("/spiritMotocycler/walk.webp"),
    "Uma vez eu dormi enquanto dirigia e...",
    1000,
  ),
};
