import type { BattleConfig } from "./config/types";
import { battleConfigs1 } from "./config/configs1";
import { battleConfigs2 } from "./config/configs2";
import { battleConfigs3 } from "./config/configs3";
import { battleConfigs4 } from "./config/configs4";
import { dungeonConfigs, dungeonRoutes } from "./config/dungeon";
import { portalWorldConfigs, portalWorldRoutes } from "./config/portalWorlds";

export type { BattleConfig, BattleCtx } from "./config/types";
export { getBattleBackgroundFromRoute } from "./config/background";

/**
 * Mapa único de batalhas, dividido em grupos por arena/NPC em arquivos irmãos.
 */
export const BATTLE_CONFIGS: Record<string, BattleConfig> = {
  ...battleConfigs1,
  ...battleConfigs2,
  ...battleConfigs3,
  ...battleConfigs4,
  ...portalWorldConfigs,
  ...dungeonConfigs,
};


export const ROUTE_TO_BATTLE_KEY: Record<string, string> = {
  "/cafeteria/battle": "cafeteria",
  "/cantina/battle": "cantina",
  "/hellroom/battle": "hellroom",
  "/director/battle": "director",
  "/footballcourt/battle": "footballCourt",
  "/hall/jailson/battle": "hallJailson",
  "/hall/center/battle": "hallCenter",
  "/hall/pandemony/battle": "hallPandemony",
  "/brodiclass/battle": "brodiclass",
  "/pcroom/battle/one": "pcroomOne",
  "/pcroom/battle/two": "pcroomTwo",
  "/pcroom/battle/three": "pcroomThree",
  "/battle/goat": "goat",
  "/battle/hungry": "hungry",
  "/battle/hungryDog": "hungryDog",
  "/battle/jhowsimar": "jhowsimar",
  "/battle/vigiaJoao": "vigiaJoao",
  "/battle/vigiaJoaquim": "vigiaJoaquim",
  "/battle/vigiaLando": "vigiaLando",
  "/battle/piupiu": "piupiu",
  "/battle/manim": "manim",
  "/battle/rice": "rice",
  "/battle/technoblade": "technoblade",
  "/battle/vandinhafragment": "vandinha",
  "/battle/truevandinha": "trueVandinha",
  "/battle/ricktoxico": "rickToxico",
  "/battle/evilmorty": "evilMorty",
  "/battle/doofusjerry": "doofusJerry",
  "/battle/mahoraga": "mahoraga",
  "/battle/baal": "baal",
  "/training": "training",
  "/battle/pvp": "pvp",
  "/battle/rickprime": "rickPrime",
  "/battle/sukuna": "shibuyaSukuna",
  "/battle/eu": "otherSelf",
  "/battle/hungryfish": "hungryFish",
  "/battle/leviathan": "leviathan",
  ...portalWorldRoutes,
  ...dungeonRoutes,
};
