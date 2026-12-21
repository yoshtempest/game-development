export const brodiClassOneEvents: SceneEvent[] = [
  {
    type: "conditional",
    condition: {
      notHasQuest: "save_ematron",
    },
    then: [
      { type: "giveQuest", questId: "save_ematron" },
    ],
  },
];
