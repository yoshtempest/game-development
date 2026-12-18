import { createNpcData } from "../jomasioNpcData";
import type { BestiaryEntryData } from "@/utils/types/player/bestiary";

export const bestiaryGroup1 = {
/* ── Jomasio ── */
  jhowsimar: {
    name: "Jhowsimar",
    description:
      "Um lutador de rua enigmático que protege os becos do Jomásio. Ninguém sabe sua verdadeira origem.",
    location: "Jomasio",
    attacks: ["Agarro", "E te Jooj"],
  },
vigiaJoao: {
    name: "Vigia João",
    description:
      "Vigia da Sala dos Professores. Leva a sério o 'entrada bloqueada a alunos sem autorização'.",
    location: "Jomasio",
    attacks: ["Cassetete", "Daqui Você Não Passa"],
  },
vigiaJoaquim: {
    name: "Vigia Joaquim",
    description:
      "Vigia da Biblioteca. Lento, mas ninguém faz barulho perto dele e sai andando.",
    location: "Jomasio",
    attacks: ["Cassetete", "Shhh!"],
  },
vigiaLando: {
    name: "Vigia Landô",
    description:
      "Vigia da passagem secreta para a quadra. Ninguém sabe como ele descobriu a passagem antes dos alunos.",
    location: "Jomasio",
    attacks: ["Cassetete", "Investida"],
  },
hungryDeath: {
    name: "Morto de Fome",
    description:
      "Um zumbi faminto que vagueia pelas ruas do Jomásio em busca de carne fresca. Dizem que era um estudante que passou tempo demais sem comer.",
    location: "Jomasio",
    attacks: ["Agarrão Faminto", "Mordida Cheia de Fome"],
  },
edson: createNpcData("edson", {
    name: "Edson",
    description:
      "Versão evoluída de um Morto de Fome, passou tanta fome e regrediu tanto seu próprio QI, que subiu de nível.",
    location: "Jomasio",
    attacks: ["Agarrão Faminto", "Mordida Cheia de Fome"],
  }),
hungryDog: {
    name: "Cachorro Faminto",
    description:
      "Cães abandonados que se uniram em matilhas famintas. Atacam qualquer um que entre em seu território.",
    location: "Jomasio",
    attacks: ["Mordida Canina", "Ataque em Matilha"],
  },
blackMouth: createNpcData("blackMouth", {
    name: "Boca Preta",
    description:
      "Um pequeno cão que antes gerava alegria ao povo, agora se transformou em um monstro terrível, que pena...",
    location: "Jomasio",
    attacks: ["Mordida Canina", "Ataque em Matilha"],
  }),
vandinhaFragment: {
    name: "Fragmento de Vandinha",
    description:
      "Uma versão fragmentada de Vandinha, espalhada por Jomasio. Cada fragmento guarda um pedaço de seu poder.",
    location: "Jomasio",
    attacks: ["Soco", "Olha o prato"],
  },
wandinha: createNpcData("wandinha", {
    name: "Vandinha Dark Era",
    description: "Uma versão do que já foi Vandinha em seus tempos góticos",
    location: "Jomasio",
    attacks: ["Tiro de Guarda Chuva", "Escuridão", "Voar"],
  }),
goat: {
    name: "Bode",
    description:
      "Um bode demoníaco que aparece nos arredores do Jomásio. Seus olhos brilham vermelho sob a lua cheia.",
    location: "Jomasio",
    attacks: ["Chifrada Infernal", "Cabeçada"],
  },
kingGoat: createNpcData("kingGoat", {
    name: "Rei Bodão",
    description:
      "O GOAT, ele reuniu tanto rancor por ser morto e ninguem sequer querer devorá-lo, que ele reencarnou como o rei",
    location: "Jomasio",
    attacks: ["Chifrada Infernal", "Cabeçada", "Berro"],
  }),
piupiu: {
    name: "Piupiu",
    description:
      "Um pombo enorme e agressivo que domina os telhados do Jomásio. Não se deixe enganar pelo tamanho — ele é mais perigoso do que parece.",
    location: "Jomasio",
    attacks: ["Bicada Certeira", "Revoada de Penas"],
  },
} satisfies Record<string, Omit<BestiaryEntryData, "npcType">>;
