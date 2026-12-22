import { STATE_FOLDER } from "@/data/sprites/sprites";
import { ALL_PREDICATES, stateData } from "@/gameRules/battle/playerStates";
import {
  ATTACK_FOLDER_ALT,
  CHARACTER_STATE_FOLDER_ALT,
} from "@/utils/paths/player/constants";
import { getBabidiAttackMode } from "@/utils/character/babidiAttackMode";
import { playerPath } from "@/utils/paths/player/playerPath";
import type { MarshadowBattleForm } from "@/utils/paths/characters/marshadow/types";
import type { BabidiAttackVariant } from "@/utils/types/character/babidi/attack";
import {
  resolveBabidiSprite,
  resolveDrikaSprite,
  resolveEmatronSprite,
  resolveLaricellSprite,
  resolveMarshadowSprite,
  resolveNatsukiSprite,
  resolveSamurionSprite,
  resolveSrGuaxinimSprite,
} from "./characterSprites";

/**
 * Resolve o sprite de batalha do player. Cada personagem com arte própria
 * responde primeiro; o fallback cobre movement/ataque e as pastas por arma.
 */
export function resolveBattleSprite(
  character: string,
  state: PlayerState,
  weapon?: string,
  form?: MarshadowBattleForm,
  babidiAttackVariant?: BabidiAttackVariant,
  sigiloPhase?: string,
): string {
  const drika = resolveDrikaSprite(character, sigiloPhase);
  if (drika) return drika;

  const babidi = resolveBabidiSprite(character, state, babidiAttackVariant);
  if (babidi) return babidi;

  const srGuaxinim = resolveSrGuaxinimSprite(character, state);
  if (srGuaxinim) return srGuaxinim;

  const natsuki = resolveNatsukiSprite(character, state);
  if (natsuki) return natsuki;

  const ematron = resolveEmatronSprite(character, state);
  if (ematron) return ematron;

  const laricell = resolveLaricellSprite(character, state);
  if (laricell) return laricell;

  const marshadow = resolveMarshadowSprite(character, state, form);
  if (marshadow) return marshadow;

  // Habilidade genérica cai no golpe básico do mesmo personagem.
  if (ALL_PREDICATES.isAbilityTrigger(state)) {
    return resolveBattleSprite(
      character,
      "attack",
      weapon,
      form,
      babidiAttackVariant,
    );
  }
  const samurion = resolveSamurionSprite(character, state, weapon);
  if (samurion) return samurion;

  // Não existe sprite de dash: reaproveita o `run` do mesmo conjunto de pastas.
  if (state === "dash") {
    return resolveBattleSprite(
      character,
      "run",
      weapon,
      form,
      babidiAttackVariant,
      sigiloPhase,
    );
  }

  const folder = stateData(STATE_FOLDER, state);
  // Babidi basic attack has two modes; resolve here because it needs `folder`.
  if (folder === null) {
    if (character === "yvel" && weapon) {
      return playerPath(`/${character}/inFight/${weapon}/${state}.webp`);
    }
    if (character === "drika" && weapon) {
      return playerPath(`/${character}/inFight/${weapon}/${state}.webp`);
    }
    if (character === "marshadow") {
      return playerPath(`/${character}/inFight/default/${state}.webp`);
    }
    if (character === "babidi") {
      return playerPath(
        `/babidi/inFight/${getBabidiAttackMode()}/${state}.webp`,
      );
    }
    return playerPath(`/${character}/inFight/${state}.webp`);
  }

  const resolved =
    stateData(CHARACTER_STATE_FOLDER_ALT[character], state) ??
    (folder === "attack" && ATTACK_FOLDER_ALT.has(character)
      ? "attacks"
      : folder);

  const babidiAttack = resolveBabidiSprite(
    character,
    state,
    babidiAttackVariant,
    folder,
  );
  if (babidiAttack) return babidiAttack;

  if (character === "yvel" && weapon) {
    return playerPath(`/${character}/inFight/${weapon}/${resolved}/${state}.webp`);
  }
  if (character === "drika" && weapon) {
    return playerPath(`/${character}/inFight/${weapon}/${resolved}/${state}.webp`);
  }
  if (character === "marshadow") {
    return playerPath(`/${character}/inFight/default/${resolved}/${state}.webp`);
  }
  if (character === "babidi") {
    return playerPath(
      `/babidi/inFight/${getBabidiAttackMode()}/${resolved}/${state}.webp`,
    );
  }
  return playerPath(`/${character}/inFight/${resolved}/${state}.webp`);
}
