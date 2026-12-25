/**
 * Cidadela, o mundo Rick and Morty (issue #222): quem está em cada canto e as
 * missões dos dois corvos e do Babidi.
 */
export const EVIL_MORTY_OFFICE_ROUTE = "/mundo/gabinete-do-evil-morty";
export const TIME_WINDOW_ROUTE = "/mundo/janela-do-tempo";
export const EVIL_MORTY_BATTLE_ROUTE = "/battle/evilmorty";
export const DOOFUS_JERRY_BATTLE_ROUTE = "/battle/doofusjerry";

/** Só se entra pela conversa com o Gato Falante. */
export const CAT_MIND_ROUTE = "/mundo/mente-do-gato";
export const CAT_MIND_QUEST = "cat_mind";

export const RESCUE_QUEST = "save_babidi";

export const CROWS_QUEST = "crow_feathers";
export const CROWS_PET = "pet_crows";

type FeatherSpot = {
  path: string;
  x: number;
  y: number;
  /** Onde procurar, dito pelos corvos e pela pena anterior. */
  hint: string;
};

/**
 * As penas aparecem uma por vez, nesta ordem: o progresso da missão já diz qual
 * falta, sem uma flag por pena. Nenhuma ocupa o caminho de quem entra.
 */
export const CROW_FEATHERS: readonly FeatherSpot[] = [
  {
    path: "/mundo/rick-and-morty",
    x: 14,
    y: 9,
    hint: "A primeira caiu na praça da Cidadela, onde todo Rick passa e nenhum olha para o chão.",
  },
  {
    path: "/mundo/capsulas",
    x: 14,
    y: 9,
    hint: "A segunda ficou no corredor das cápsulas, presa no cheiro.",
  },
  {
    path: EVIL_MORTY_OFFICE_ROUTE,
    x: 13,
    y: 9,
    hint: "A última está no gabinete do Evil Morty. Ele acha que é decoração.",
  },
];

/** A cela do Babidi no gabinete. */
export const BABIDI_CELL = { x: 13, y: 5 } as const;
