import {
  resolveBattleSprite,
  playerPath,
  playerPathEmatronHabilities,
} from "@/utils/paths";
import { resolveSpriteState } from "@/gameRules/battle/playerStates";

import { TRANSFORMATION_FRAMES } from "@/components/Game/Entities/Player/Battle/constants";
import type { BabidiAttackVariant } from "@/utils/types/character/babidi/attack";

interface ResolvePlayerSpriteParams {
  character: CharacterId;
  state: PlayerState;
  weapon?: string;
  form?: "vastolordForm";
  transformationFrame?: number | null;
  teleportSprite: boolean;
  hakai?: boolean;
  preAtomic: boolean;
  outroExpression?: "victory" | "defeat" | null;
  babidiAttackVariant?: BabidiAttackVariant;
  sigiloPhase?: string;
}

export function resolvePlayerSprite({
  character,
  state,
  weapon,
  form,
  transformationFrame,
  teleportSprite,
  outroExpression = null,
  babidiAttackVariant,
  hakai = false,
  sigiloPhase,
}: ResolvePlayerSpriteParams): string {
  const resolvedState = resolveSpriteState(state, character, form);

  // Fim da batalha: o sprite na arena vira o mesmo retrato que o BattleOutro
  // exibe (`expressions/victory|defeat.webp`). Vence qualquer outro override
  // porque, com o resultado definido, nada mais está em andamento.
  if (outroExpression) {
    return playerPath(`/${character}/expressions/${outroExpression}.webp`);
  }

  // Não trocar o sprite do Marshadow para `starting.webp` quando qualquer habilidade
  // é "preparada": o cliente pediu para manter o sprite base do personagem.

  if (form === "vastolordForm" && transformationFrame != null) {
    const frame = TRANSFORMATION_FRAMES[transformationFrame] ?? "screamOne";

    return playerPath(
      `/marshadow/inFight/vastolordForm/transformating/${frame}.webp`,
    );
  }

  if (character === "ematron") {
    if (teleportSprite) {
      return playerPathEmatronHabilities(`/teleport/teleport.webp`);
    }
    if (hakai) {
      return playerPathEmatronHabilities("/domainExpansion/hakai.webp");
    }
  }

  return resolveBattleSprite(
    character,
    resolvedState,
    weapon,
    form,
    babidiAttackVariant,
    sigiloPhase,
  );
}
