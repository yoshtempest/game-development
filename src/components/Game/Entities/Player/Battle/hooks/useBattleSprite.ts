import { useEffect, useState } from "react";

import {
  basicComboSpritePath,
  idleFrameSprite,
  playerPath,
  resolveBattleSprite,
} from "@/utils/paths";
import { resolveSpriteState } from "@/gameRules/battle/playerStates";
import {
  getBasicComboStep,
  usesBasicCombo,
} from "@/gameRules/battle/basicCombo";
import { getYraStandInSprite } from "@/utils/paths/resolve/characterSprites";
import { getEnergyPose } from "@/data/sprites/energyFrames";
import { getIdleFrames, IDLE_FRAME_MS } from "@/data/sprites/idleFrames";

import { resolvePlayerSprite } from "@/components/Game/Entities/Player/Battle/utils/resolvePlayerSprite";

import type { BabidiAttackVariant } from "@/utils/types/character/babidi/attack";
import {
  DIVERGENT_FIST_ATTACK_STATES,
  MISSING_DIVERGENT_FIST_SPRITES,
  MISSING_TOXIC_SPRITES,
  MISSING_YRA_SPRITES,
  getBattleFallbackState,
  missingComboSprites,
  resolveBattleBaseSprite,
} from "./battleSpriteHelpers";
import { clearGameInterval, setGameInterval } from "@/utils/gameTicker";

interface UseBattleSpriteParams {
  character: CharacterId;
  state: PlayerState;
  weapon?: string;
  form?: "vastolordForm";
  transformationFrame?: number | null;
  teleportSprite: boolean;
  preAtomic: boolean;
  outroExpression?: "victory" | "defeat" | null;
  babidiAttackVariant?: BabidiAttackVariant;
  babidiMachineGamaControl?: boolean;
  babidiToxicForm?: boolean;
  hakai?: boolean;
  sigiloPhase?: string;
  basicComboStep?: number;
  /** Punho Divergente do natsuki ativo: sprite de `habilities/divergentFist/`. */
  divergentFistActive?: boolean;
}

export function useBattleSprite({
  character,
  state,
  weapon,
  form,
  transformationFrame,
  teleportSprite,
  preAtomic,
  outroExpression = null,
  babidiAttackVariant,
  babidiMachineGamaControl = false,
  babidiToxicForm = false,
  hakai = false,
  sigiloPhase,
  basicComboStep,
  divergentFistActive = false,
}: UseBattleSpriteParams) {
  const resolvedState = resolveSpriteState(state, character, form);

  // Trava o sprite da habilidade até o fim da animação de ataque: vira true no
  // activation e só volta a false quando o personagem sai de um estado de
  // ataque — ou seja, depois que `prePunch` → `punch` já foi exibido. Um ataque
  // comum posterior não reativa a trava porque `divergentFistActive` está false.
  const [divergentFistSpriteOn, setDivergentFistSpriteOn] = useState(false);

  useEffect(() => {
    if (divergentFistActive) {
      setDivergentFistSpriteOn(true);
      return;
    }
    if (!DIVERGENT_FIST_ATTACK_STATES.has(state)) {
      setDivergentFistSpriteOn(false);
    }
  }, [divergentFistActive, state]);

  const useDivergentSprites = divergentFistActive || divergentFistSpriteOn;

  const energyPose =
    state === "charging" && !outroExpression ? getEnergyPose(character) : null;

  const stateSrc = resolvePlayerSprite({
    character,
    state,
    weapon,
    form,
    transformationFrame,
    teleportSprite,
    preAtomic,
    outroExpression,
    babidiAttackVariant,
    hakai,
    sigiloPhase,
  });
  // Sentar usa a arte da exploração, que não mora em `inFight/`.
  const plainSrc =
    state === "sitting" && !outroExpression
      ? playerPath(`/${character}/movement/sitting.webp`)
      : (energyPose ?? stateSrc);

  const comboSrc =
    state === "attack" &&
    basicComboStep != null &&
    !outroExpression &&
    usesBasicCombo(character)
      ? basicComboSpritePath(
          plainSrc,
          getBasicComboStep(basicComboStep).sprite,
        )
      : null;
  const usableComboSrc =
    comboSrc && !missingComboSprites.has(comboSrc) ? comboSrc : null;

  const { baseSrc, toxicCandidate, toxicPlaceholder, divergentCandidate } =
    resolveBattleBaseSprite({
      character,
      resolvedState,
      plainSrc,
      usableComboSrc,
      babidiMachineGamaControl,
      babidiToxicForm,
      divergentSpritesActive: useDivergentSprites,
      outroExpression,
    });

  // Sequência idle do personagem (e forma/arma): 1 frame = parado, >1 = animado.
  const idleFrames = getIdleFrames(character, form, weapon);

  // O `divergentFist/` só tem `idle.webp` (sem idle2/idle3): animar a sequência
  // do personagem ali geraria 404 a cada ciclo. No sprite normal a animação
  // continua como antes.
  const animateIdle =
    state === "idle" && baseSrc !== divergentCandidate && idleFrames.length > 1;
  const [idleFrame, setIdleFrame] = useState(0);

  useEffect(() => {
    if (!animateIdle) {
      setIdleFrame(0);
      return;
    }

    const timer = setGameInterval(() => {
      setIdleFrame((current) => (current + 1) % idleFrames.length);
    }, IDLE_FRAME_MS);

    return () => clearGameInterval(timer);
  }, [animateIdle, idleFrames]);

  // Erro de sprite cai num estado "seguro" (run/jump) sem interromper o loop:
  // o fallback vira um src próprio, não substitui o `baseSrc` que o effect
  // monitora para limpar o estado quando o estado do personagem muda.
  const [errorSrc, setErrorSrc] = useState<string | null>(null);

  // O mesmo arquivo pode servir a estados diferentes (`walk`/`preWalk`,
  // `attack`/`punch`), então o estado também faz parte da chave do fallback.
  useEffect(() => {
    setErrorSrc(null);
  }, [baseSrc, resolvedState]);

  // Lembrar a falha evita pedir de novo o arquivo (e piscar a imagem quebrada)
  // a cada troca de estado.
  const standInSrc =
    character === "yra" && MISSING_YRA_SPRITES.has(baseSrc)
      ? getYraStandInSprite(state)
      : null;
  const src =
    errorSrc ?? standInSrc ?? idleFrameSprite(baseSrc, idleFrames, idleFrame);

  const handleSpriteError = () => {
    if (divergentCandidate !== null && baseSrc === divergentCandidate) {
      MISSING_DIVERGENT_FIST_SPRITES.add(divergentCandidate);
      // Volta exatamente ao sprite do estado atual — por exemplo `jump` cai em
      // `inFight/jump/jump.webp`, não no idle genérico.
      setErrorSrc(plainSrc);
      return;
    }

    if (toxicCandidate !== null && !toxicPlaceholder) {
      MISSING_TOXIC_SPRITES.add(toxicCandidate);
      setErrorSrc(
        resolvePlayerSprite({
          character,
          state,
          weapon,
          form,
          transformationFrame,
          teleportSprite,
          preAtomic,
          outroExpression,
          babidiAttackVariant,
          hakai,
          sigiloPhase,
        }),
      );
      return;
    }

    // Personagens sem `expressions/victory|defeat.webp` quebrariam a imagem na
    // arena; nesse caso volta para o sprite normal da batalha (o BattleOutro
    // segue inalterado, com o mesmo retrato que falhar nele).
    if (outroExpression) {
      setErrorSrc(
        resolvePlayerSprite({
          character,
          state,
          weapon,
          form,
          transformationFrame,
          teleportSprite,
          preAtomic,
          outroExpression: null,
          babidiAttackVariant,
          sigiloPhase,
        }),
      );
      return;
    }

    if (usableComboSrc && baseSrc === usableComboSrc) {
      missingComboSprites.add(usableComboSrc);
      setErrorSrc(plainSrc);
      return;
    }

    if (character === "yra" && !standInSrc) {
      MISSING_YRA_SPRITES.add(baseSrc);
      setErrorSrc(getYraStandInSprite(state));
      return;
    }

    const fallbackState = getBattleFallbackState(resolvedState);

    if (!fallbackState) {
      return;
    }

    setErrorSrc(
      resolveBattleSprite(
        character,
        fallbackState,
        weapon,
        form,
        babidiAttackVariant,
        sigiloPhase,
      ),
    );
  };

  return {
    src,
    handleSpriteError,
    resolvedState,
    toxicPlaceholder,
  };
}
