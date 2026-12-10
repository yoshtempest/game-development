import { npcPath } from "@/utils/paths";

import { createQuests } from "@/utils/quest/createQuest";

export const SIDE_QUESTS = createQuests({
  give_orange_juice: {
    name: "Dê o suco de laranja",
    image: npcPath("/jailson/default.webp"),
    description: "Agora eu to a fim de relaxar, me traga um suco de laranja.",
    rewardsType: "xp",
    rewards: 40,
    type: "sidequest",
    counter: 1,
    progress: 0,
    completed: false,
  },
  create_map: {
    name: "Preciso de uma peça",
    image: npcPath("/jailson/default.webp"),
    description:
      "Se você me trouxer a peça que eu quero, eu faço um mapa pra você",
    rewardsType: "xp",
    rewards: 40,
    type: "sidequest",
    counter: 1,
    progress: 0,
    completed: false,
  },
  get_suspect_milk: {
    name: "Pegue o leite suspeito",
    image: npcPath("/remedinha/default.webp"),
    description: "Quero fazer um bolo com aquele leite bovino",
    rewardsType: "xp",
    rewards: 40,
    type: "sidequest",
    counter: 1,
    progress: 0,
    completed: false,
  },
} as const);
