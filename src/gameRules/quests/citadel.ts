type QuestState = { completed?: boolean } | undefined;

type RickTalkInput = {
  rescue: QuestState;
  capsule: QuestState;
  isBabidi: boolean;
};

export type RickTalk =
  | "askRescue"
  | "rescueWaiting"
  | "needsBabidi"
  | "askCapsule"
  | "capsuleWaiting"
  | "capsuleThanks";

/**
 * O que o Rick da Cidadela diz. O resgate vem primeiro porque é ele que põe o
 * Babidi no grupo; quem já joga com um Babidi pode fazer as duas missões juntas.
 */
export function getRickTalk({
  rescue,
  capsule,
  isBabidi,
}: RickTalkInput): RickTalk {
  if (!rescue) return "askRescue";
  if (!rescue.completed && !(isBabidi && !capsule?.completed)) {
    return "rescueWaiting";
  }
  if (capsule?.completed) return "capsuleThanks";
  if (!isBabidi) return "needsBabidi";
  return capsule ? "capsuleWaiting" : "askCapsule";
}
