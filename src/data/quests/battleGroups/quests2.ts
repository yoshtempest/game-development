import { battleQuest } from "../battleQuest";
import { npcPath, playerPath } from "@/utils/paths";

export const battleQuests2 = {
  x1_slimita: battleQuest(
    "O Jailson é só meu!",
    npcPath("/slimita/right.webp"),
    "O jailson é só meu, se quer ele terá que passar por mim primeiro!",
    1000,
  ),
  x1_hungry_king: battleQuest(
    "Não tire nosso lorde de nós",
    npcPath("/hungryKing/default.webp"),
    "Nosso lorde Samurion nos adora, você não pode levar ele embora!",
    1000,
  ),
  x1_maugrelo: battleQuest(
    "O Peru é meu",
    npcPath("/maugrelo/right.webp"),
    "Você não vai tirar o Peru de mim, vamos lutar pelo Peru!",
    1000,
  ),
  x1_neimito: battleQuest(
    "Você não vai tirar ele do meu Genjutsu, certo?",
    npcPath("/neimito/right.webp"),
    "Ematron, não acredite nele! Eu sou de fato o menino Ney",
    1000,
  ),
  x1_planetary_sisters: battleQuest(
    "Num da para passar!",
    npcPath("/system/default.webp"),
    "Tire esses planetas da frente",
    1000,
  ),
  x1_maura: battleQuest(
    "Quem é essa doida?",
    npcPath("/system/default.webp"),
    "Ela é muito perigosa, dá para sentir a insanidade daqui",
    1000,
  ),
  x1_srGuaxinim: battleQuest(
    "Que a ira de Baal caia sobre você!",
    playerPath("/srGuaxinim/default.webp"),
    "Baal está furioso!",
    500,
  ),
  x1_manim: battleQuest(
    "Isso é problema minha gente",
    npcPath("/manim/right.webp"),
    "Você não vai fugir, tá bom?",
    1000,
  ),
  x1_denis: battleQuest(
    "Tu é um mané mesmo",
    npcPath("/manim/right.webp"),
    "Malandro é malandro, Denis é mané",
    1000,
  ),
  x1_leviathan: battleQuest(
    "Estou de boa na lagoa",
    npcPath("/leviathan/walk.webp"),
    "Saí daqui mano",
    1000,
  ),
  x1_true_vandinha: battleQuest(
    "Fugir? Nos seus sonhos!",
    npcPath("/trueVandinha/right.webp"),
    "Sinta o poder de minha forma final!",
    10000,
  ),
  x1_mobydick: battleQuest(
    "Derrote a Moby Dick ancestral",
    npcPath("/mobyDick/walk.webp"),
    "Humano, desapareça de minha frente",
    10000,
  ),
  x1_technoblade: battleQuest(
    "Technoblade nunca perde",
    npcPath("/technoblade/right.webp"),
    "Senti saudades desse sentimento de lutar",
    10000,
  ),
  x1_madame: battleQuest(
    "Certamente estou invisível",
    npcPath("/madame/default.webp"),
    "Sinto... uma vontade de comer desgraçada",
    10000,
  ),
  x1_baal: battleQuest(
    "Estou furioso",
    npcPath("/baal/default.webp"),
    "VOU ACABAR COM A TUA RAÇA, HUMANO MISERÁVEL!",
    10000,
  ),
};
