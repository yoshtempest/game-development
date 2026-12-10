import {
  jomasioPath,
  playerPath,
  npcPath,
  itemPath,
  rootAssetPath,
} from "@/utils/paths";

export const locations = [
  { name: "Hall", image: jomasioPath("/hall/one.webp") },
  { name: "Cantina", image: jomasioPath("/cantina.webp") },
  { name: "Biblioteca", image: jomasioPath("/library/default.webp") },
  { name: "Sala dos PCs", image: jomasioPath("/pcsRoom.webp") },
  { name: "Quadra", image: jomasioPath("/footballCourt.webp") },
  { name: "Cafeteria", image: jomasioPath("/cafeteria.webp") },
];

export const bosses = [
  {
    name: "Jailson",
    image: npcPath("/jailson/default.webp"),
    desc: "O rei da delícia",
  },
  {
    name: "Irmãs Planetárias",
    image: npcPath("/planetarySisters/mary.webp"),
    desc: "Guardiãs do centro",
  },
  {
    name: "Maurão",
    image: npcPath("/maurao/default.webp"),
    desc: "A fera do pandemônio",
  },
  {
    name: "Vandinha",
    image: npcPath("/vandinhaFragment/default.webp"),
    desc: "Fragmento sombrio",
  },
  {
    name: "JhowSimar",
    image: npcPath("/jhowsimar/default.webp"),
    desc: "O lendário porteiro",
  },
  {
    name: "Hungry King",
    image: npcPath("/hungryKing/default.webp"),
    desc: "Rei da fome",
  },
  {
    name: "Juan Derson",
    image: npcPath("/janderson/right.webp"),
    desc: "Professor do café",
  },
  {
    name: "Bode",
    image: npcPath("/goat/default.webp"),
    desc: "Cardápio principal",
  },
];

export const characters = [
  {
    name: "Marshadow",
    image: playerPath("/marshadow/expressions/default.webp"),
    class: "Espadachim",
  },
  {
    name: "SrGuaxinim",
    image: playerPath("/srGuaxinim/expressions/default.webp"),
    class: "Explosivo",
  },
  {
    name: "Drika",
    image: playerPath("/drika/expressions/default.webp"),
    class: "Inquisidora",
  },
  {
    name: "Natsuki",
    image: playerPath("/natsuki/expressions/default.webp"),
    class: "Tanque",
  },
  {
    name: "Ematron",
    image: playerPath("/ematron/expressions/default.webp"),
    class: "Atacante",
  },
  {
    name: "Yvel",
    image: playerPath("/yvel/expressions/default.webp"),
    class: "Boxeador",
  },
  {
    name: "Babidi n.º 78==Dζ3",
    image: playerPath("/babidi/default.webp"),
    class: "Versátil",
  },
  {
    name: "Laricell",
    image: playerPath("/laricell/default.webp"),
    class: "Atiradora",
  },
  {
    name: "CamyKaze",
    image: playerPath("/camyKaze/default.webp"),
    class: "Lutadora",
  },
  {
    name: "Samurion",
    image: playerPath("/samurion/default.webp"),
    class: "Berserker",
  },
  { name: "Y.R.A", image: playerPath("/yra/default.webp"), class: "DPS" },
];

export const funnyMoments = [
  {
    title: "O Peru",
    desc: "Tu num é nem gente Peru! Glu Glu Glu Glu Glu",
    image: itemPath("peru.webp"),
  },
  {
    title: "Deliciômetro",
    desc: "Meça o nível de delícia da sua gameplay com este medidor sagrado.",
    image: rootAssetPath("deliciometro.webp"),
  },
  {
    title: "Morto de Fome",
    desc: "É duas fungada e a comida se acaba, é duas pedalada e a corrente cai.",
    image: npcPath("/hungryDeath/face.webp"),
  },
  {
    title: "Leite Suspeito",
    desc: "Achou um leite na cantina? Melhor pensar duas vezes antes de beber.",
    image: itemPath("suspect_milk.webp"),
  },
];
