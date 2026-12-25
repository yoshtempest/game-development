import { npcPath } from "@/utils/paths";
import { createQuests } from "@/utils/quest/createQuest";

/** Missão do Doofus Rick em cada mundo: vencer quem o conselho pôs lá. */
function worldQuest(world: string, chief: string, rewards: number) {
  return {
    name: `Conselho em ${world}`,
    image: npcPath("/doofusRick/default.webp"),
    description: `Vença ${chief} no mundo ${world}`,
    rewardsType: "xp" as const,
    rewards,
    type: "history" as const,
    counter: 1,
    progress: 0,
    completed: false,
  };
}

const STRONGEST = "o homem mais forte abaixo dos céus";

/** O id é também a flag de chefe vencido (`getWorldFlag`). */
export const WORLD_QUESTS = createQuests({
  world_jibaro: worldQuest("Jibaro", "Ains", 300),
  world_dracula: worldQuest("Dracula", "o primeiro pesadelo", 500),
  world_jujutsu: worldQuest("Jujutsu", "Technoblade", 700),
  world_nanatsu: worldQuest("Nanatsu no Taizai", STRONGEST, 900),
  world_harryPotter: worldQuest("Harry Potter", STRONGEST, 1000),
  world_draconicum: worldQuest("Draconicum Domain", STRONGEST, 1100),
  world_jojo: worldQuest("Jojo", "o cavaleiro negro", 1300),
  world_bleach: worldQuest("Bleach", "o criador do caos", 1400),
  world_dragonBall: worldQuest("Dragon Ball", "o devorador de mundos", 1500),
  world_fate: worldQuest("Fate", "a obra-prima", 1600),
  world_supernatural: worldQuest("Supernatural", "o monstro não encontrado", 1700),
  world_transcendent: worldQuest("Plano transcendente", "Ouroboros", 2000),
});
