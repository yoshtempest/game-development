import { ProjectileConstants } from "@/data/projectile";
import { getViewportSize } from "@/utils/viewport";
import { getBossSizeMultiplier } from "@/utils/npc/getSpritePath";

import { BattleBabidiEntities } from "./BabidiEntities";
import { BattleCharacterEffects } from "./CharacterEffects";
import { BattleExtraEntities } from "./ExtraEntities";
import { BattlePlayerEntities } from "./PlayerEntities";
import { BattleWorldEntities } from "./WorldEntities";
import type { BattleEntitiesProps } from "./types";

export function BattleEntities(props: BattleEntitiesProps) {
  const {
    npcType,
    battle,
    isAlfa = false,
    bombTargets = [],
    layer = "full",
  } = props;

  const battleScaleX = getViewportSize().width / ProjectileConstants.MAP_WIDTH;
  const battleScaleY =
    getViewportSize().height / ProjectileConstants.MAP_HEIGHT;

  const activeBombIds = new Set(bombTargets.map((b) => b.id));
  const bossSizeMultiplier = getBossSizeMultiplier(
    npcType,
    battle.npcPhase,
    isAlfa,
  );

  return (
    <>
      {/* Camada remota: só o jogador do outro cliente e o que ele gera. NPC,
          inimigos, projéteis do NPC e loot já existem na cena local. */}
      {layer === "full" && (
        <BattleWorldEntities
          {...props}
          activeBombIds={activeBombIds}
          battleScaleX={battleScaleX}
          battleScaleY={battleScaleY}
        />
      )}

      <BattlePlayerEntities
        {...props}
        battleScaleX={battleScaleX}
        battleScaleY={battleScaleY}
      />

      <BattleBabidiEntities
        {...props}
        battleScaleX={battleScaleX}
        battleScaleY={battleScaleY}
      />

      <BattleCharacterEffects
        {...props}
        battleScaleX={battleScaleX}
        battleScaleY={battleScaleY}
        bossSizeMultiplier={bossSizeMultiplier}
      />

      <BattleExtraEntities
        {...props}
        battleScaleX={battleScaleX}
        battleScaleY={battleScaleY}
      />
    </>
  );
}
