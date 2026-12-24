import type { RefObject } from "react";

import { type DoofusRickSpot } from "@/hooks/scene/doofusRick/useDoofusRick";
import { createToolInteraction } from "@/interactions/builder";
import type { ToolDeps } from "@/utils/types/interaction";
import type { InventoryItem } from "@/utils/types/player/inventory";
import type { Character } from "@/utils/types/player/player";
import type {
  ProfessionId,
  ProfessionProficiency,
} from "@/utils/types/player/profession";

import { jomasioEntranceRocks } from "@/scenes/jomasioEntrance";
import { ITEMS } from "@/data/items";
import {
  getOresByRockLevel,
  getLowestOreLevel,
} from "@/data/professions/oreLevels";
import {
  WOOD_LEVELS,
  getWoodLevelByTreeLevel,
} from "@/data/professions/woodLevels";
import { getBestCrop } from "@/data/professions/cropLevels";
import { rollCropGather } from "@/gameRules/professions/crop";
import { rollWoodGather } from "@/gameRules/professions/wood";
import { rollMineGather } from "@/gameRules/professions/mine";
import { rollProfessionMaterial } from "@/gameRules/professions/weapon";
import { rockGridKey, toRockTiles } from "@/gameRules/movement/rocks";
import { THREE_THOUSAND_MS } from "@/data/ms";
import {
  INTERACTION_LABELS,
  POPUP_MESSAGES,
  TOOL_REQUIRED_MESSAGES,
  gatherResult,
  professionLevelRequired,
} from "@/data/messages";

export const MINE_COOLDOWN_MS = THREE_THOUSAND_MS;

/**
 * Pontos onde o Doofus Rick pode estar a cada visita. Só o pátio de baixo
 * (y=8..13) é alcançável — o de cima fica atrás da parede da linha 5 —, e
 * os pontos evitam as rochas (y=10), o tile do Rick Prime e o corredor
 * spawn → porta (x=7).
 */
export const DOOFUS_RICK_SPOTS: readonly DoofusRickSpot[] = [
  { gridX: 2, gridY: 13 },
  { gridX: 5, gridY: 11 },
  { gridX: 11, gridY: 12 },
  { gridX: 12, gridY: 8 },
  { gridX: 14, gridY: 13 },
  { gridX: 15, gridY: 11 },
];

export const ROCK_TILES = toRockTiles(jomasioEntranceRocks);

/**
 * Canteiros do Agricultor (issue #136), no gramado do outro lado da rua.
 * Sem sprite: como a árvore, só o rótulo aparece ao chegar perto.
 */
const CROP_TILES = [
  { x: 0, y: 12 },
  { x: 0, y: 13 },
] as const;

export const CROP_LABELS = Object.fromEntries(
  CROP_TILES.map(({ x, y }) => [`${x},${y}`, INTERACTION_LABELS.HARVEST]),
);

export const ROCK_LABELS = Object.fromEntries(
  jomasioEntranceRocks.map((rock) => [
    rockGridKey(rock),
    INTERACTION_LABELS.MINE,
  ]),
);

export type MineRockDeps = ToolDeps & {
  addItem: (item: InventoryItem) => void;
  character: Character;
  getProficiency: (
    character: Character,
    professionId: ProfessionId,
  ) => ProfessionProficiency;
  addProficiencyXP: (
    character: Character,
    professionId: ProfessionId,
    amount: number,
  ) => void;
  equippedWeaponId: string | null;
  showProfessionBadge: (profession: ProfessionId) => void;
};

function createMineRockHandler(
  rockLevel: number,
  lastMineTimeRef: RefObject<number>,
) {
  return createToolInteraction<MineRockDeps>(
    "weapon_pickaxe",
    TOOL_REQUIRED_MESSAGES.PICKAXE,
    (deps) => {
      if (Date.now() - lastMineTimeRef.current < MINE_COOLDOWN_MS) {
        deps.setPopup(POPUP_MESSAGES.ROCK_ON_COOLDOWN);
        return;
      }
      lastMineTimeRef.current = Date.now();

      const { level } = deps.getProficiency(deps.character, "miner");

      const ores = getOresByRockLevel(rockLevel);
      if (ores.length === 0) {
        deps.setPopup(POPUP_MESSAGES.ROCK_WITHOUT_ORE);
        return;
      }

      if (level < rockLevel) {
        deps.setPopup(
          professionLevelRequired(
            "Mineiro",
            rockLevel,
            level,
            "minerar esta rocha",
          ),
        );
        return;
      }

      const result = rollMineGather(rockLevel, level);
      const rolled = result?.items ?? [];

      deps.showProfessionBadge("miner");

      const material = deps.equippedWeaponId
        ? rollProfessionMaterial(deps.equippedWeaponId)
        : null;
      if (material) rolled.push(material);

      rolled.forEach(({ itemId, qty }) => deps.addItem({ id: itemId, qty }));

      const summary = rolled
        .map(({ itemId, qty }) => `${ITEMS[itemId]?.name ?? itemId} x${qty}`)
        .join(", ");

      const xpGained = result?.xpGained ?? 0;
      deps.setPopup(
        gatherResult("Você minerou a rocha!", summary, xpGained, "Mineiro"),
      );

      if (xpGained > 0) {
        deps.addProficiencyXP(deps.character, "miner", xpGained);
      }
    },
  );
}

function createChopWoodHandler(treeLevel: number) {
  return createToolInteraction<MineRockDeps>(
    "weapon_axe",
    TOOL_REQUIRED_MESSAGES.AXE,
    (deps) => {
      const { level } = deps.getProficiency(deps.character, "lumberjack");

      const wood = getWoodLevelByTreeLevel(treeLevel);
      if (!wood) {
        deps.setPopup(POPUP_MESSAGES.TREE_WITHOUT_WOOD);
        return;
      }

      if (level < wood.treeLevel) {
        deps.setPopup(
          professionLevelRequired(
            "Lenhador",
            wood.treeLevel,
            level,
            "lenhar esta árvore",
          ),
        );
        return;
      }

      const { items: rolled, xpGained } = rollWoodGather(wood, level);

      deps.showProfessionBadge("lumberjack");

      const material = deps.equippedWeaponId
        ? rollProfessionMaterial(deps.equippedWeaponId)
        : null;
      if (material) rolled.push(material);

      rolled.forEach(({ itemId, qty }) => deps.addItem({ id: itemId, qty }));

      const summary = rolled
        .map(({ itemId, qty }) => `${ITEMS[itemId]?.name ?? itemId} x${qty}`)
        .join(", ");

      deps.setPopup(
        gatherResult("Você lenhou a árvore!", summary, xpGained, "Lenhador"),
      );

      if (xpGained > 0) {
        deps.addProficiencyXP(deps.character, "lumberjack", xpGained);
      }
    },
  );
}

/** Tempo até o canteiro dar outra colheita. */
const HARVEST_COOLDOWN_MS = THREE_THOUSAND_MS;

/** Colhe a melhor planta que o Agricultor do jogador já sabe cuidar. */
function createHarvestHandler(lastHarvestTimeRef: RefObject<number>) {
  return createToolInteraction<MineRockDeps>(
    "weapon_hoe",
    TOOL_REQUIRED_MESSAGES.HOE,
    (deps) => {
      if (Date.now() - lastHarvestTimeRef.current < HARVEST_COOLDOWN_MS) {
        deps.setPopup(POPUP_MESSAGES.CROP_ON_COOLDOWN);
        return;
      }
      const { level } = deps.getProficiency(deps.character, "farmer");
      const crop = getBestCrop(level);
      if (!crop) return;
      lastHarvestTimeRef.current = Date.now();

      const { items: rolled, xpGained } = rollCropGather(crop, level);
      deps.showProfessionBadge("farmer");

      const material = deps.equippedWeaponId
        ? rollProfessionMaterial(deps.equippedWeaponId)
        : null;
      if (material) rolled.push(material);

      rolled.forEach(({ itemId, qty }) => deps.addItem({ id: itemId, qty }));

      const summary = rolled
        .map(({ itemId, qty }) => `${ITEMS[itemId]?.name ?? itemId} x${qty}`)
        .join(", ");
      deps.setPopup(
        gatherResult("Você colheu o canteiro!", summary, xpGained, "Agricultor"),
      );

      if (xpGained > 0) {
        deps.addProficiencyXP(deps.character, "farmer", xpGained);
      }
    },
  );
}

/** Mapa de interações de coleta da cena (rochas, árvore e canteiros). */
export function buildGatherInteractions(
  gatherDeps: MineRockDeps,
  lastMineTimeRef: RefObject<number>,
  lastHarvestTimeRef: RefObject<number>,
): Record<string, () => void> {
  const rockInteractions = Object.fromEntries(
    jomasioEntranceRocks.map((rock) => [
      rockGridKey(rock),
      () =>
        createMineRockHandler(getLowestOreLevel(), lastMineTimeRef)(
          gatherDeps,
        ),
    ]),
  );

  return {
    ...rockInteractions,
    ...Object.fromEntries(
      CROP_TILES.map(({ x, y }) => [
        `${x},${y}`,
        () => createHarvestHandler(lastHarvestTimeRef)(gatherDeps),
      ]),
    ),
    "5,7": () =>
      createChopWoodHandler(WOOD_LEVELS[0]?.treeLevel ?? 0)(gatherDeps),
  };
}
