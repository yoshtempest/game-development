import type { ComponentProps } from "react";

import type { NPCBattleState } from "@/utils/types/npc/npc";
import { rebaseEpochTimes } from "@/utils/rebaseEpochTimes";
import type { BattleSceneChrome } from "../SceneChrome";
import type { BattleWorld } from "../World";

type ChromeProps = ComponentProps<typeof BattleSceneChrome>;
type WorldProps = ComponentProps<typeof BattleWorld>;

/** A cena de um instante: os mesmos props que a desenharam. */
export type SceneShotData = {
  at: number;
  chrome: ChromeProps;
  world: WorldProps;
};

/**
 * O ataque do NPC altera `ai` no próprio objeto (arena, dash). Sem copiar, todo
 * retrato mostraria o estado do fim da luta.
 */
function freezeAi(ai: NPCBattleState["ai"]): NPCBattleState["ai"] {
  if (!ai) return ai;
  return Object.fromEntries(
    Object.entries(ai).map(([key, value]) => [
      key,
      value && typeof value === "object" && !Array.isArray(value)
        ? { ...value }
        : value,
    ]),
  );
}

/** O resto dos props é estado imutável do React: guardar a referência basta. */
export function captureSceneShot(
  chrome: ChromeProps,
  world: WorldProps,
  now: number,
): SceneShotData {
  const npc = { ...world.npc, ai: freezeAi(world.npc.ai) };
  return {
    at: now,
    chrome,
    world: {
      ...world,
      npc,
      battleEntitiesProps: { ...world.battleEntitiesProps, npc },
    },
  };
}

const noop = () => {};

/**
 * Props prontos para redesenhar o retrato agora: os instantes de relógio andam
 * junto (status, agarrão, papel prestes a explodir) e o que é botão ou aviso
 * da batalha ao vivo fica de fora.
 */
export function prepareSceneShot(
  { at, chrome, world }: SceneShotData,
  now: number,
): { chrome: ChromeProps; world: WorldProps } {
  const offset = now - at;
  const player = rebaseEpochTimes(world.player, offset);
  const npc = {
    ...world.npc,
    stuckPapers: rebaseEpochTimes(world.npc.stuckPapers, offset),
  };
  return {
    chrome: {
      ...chrome,
      player,
      showIntro: false,
      battlePaused: false,
      skipIntro: noop,
      navigate: noop,
    },
    world: {
      ...world,
      player,
      npc,
      battleEntitiesProps: {
        ...world.battleEntitiesProps,
        player,
        npc,
        onBabidiShieldEnd: noop,
      },
      lootNotifications: [],
      // Os dois só ligam botões de pular animação nesta camada.
      transformationFrame: null,
      honoredSequence: false,
      skipVastolordTransform: noop,
      skipHonoredOne: noop,
    },
  };
}
