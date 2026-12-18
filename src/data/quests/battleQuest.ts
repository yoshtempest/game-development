export function battleQuest(
  name: string,
  image: string,
  description: string,
  rewards: number,
) {
  return {
    name,
    image,
    description,
    type: "history" as const,
    rewardsType: "coin" as const,
    rewards,
    counter: 1,
    progress: 0,
    completed: false,
  };
}

