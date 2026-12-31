import { GenericAbilityButton } from "@/components/Game/Battle/Buttons/GenericAbilityButton";
import { getSsjStageLabel } from "@/gameRules/battle/characters/ematron/forms";
import type { EmatronFormsApi } from "@/hooks/battle/player/characters/ematron/forms/types";

type Props = {
  api: EmatronFormsApi;
  disabled: boolean;
};

const SSJ_ACCENT = "#ffd21f";
const UI_ACCENT = "#d8f0ff";
const KAIOKEN_ACCENT = "#ff3b2f";

export function EmatronSsjButton({ api, disabled }: Props) {
  const {
    forms,
    nextSsjStage,
    maxSsjStage,
    ssjUsable,
    ssjRemaining,
    ssjPress,
  } = api;
  const currentLabel = getSsjStageLabel(forms.ssjStage);
  const nextLabel = nextSsjStage ? getSsjStageLabel(nextSsjStage) : null;
  const label =
    maxSsjStage === 0
      ? "SSJ (Nv15)"
      : nextLabel
        ? currentLabel
          ? `${currentLabel}→${nextLabel}`
          : nextLabel
        : (currentLabel ?? "SSJ");

  return (
    <GenericAbilityButton
      characterId="ematron"
      abilityId="ssj"
      label={label}
      accent={forms.ssjStage === 5 || nextSsjStage === 5 ? UI_ACCENT : SSJ_ACCENT}
      ready={ssjRemaining <= 0 && ssjUsable}
      remaining={ssjRemaining}
      disabled={disabled || !ssjUsable}
      onClick={ssjPress}
    />
  );
}

export function EmatronKaiokenButton({ api, disabled }: Props) {
  const { forms, kaiokenUsable, kaiokenPress } = api;
  return (
    <GenericAbilityButton
      characterId="ematron"
      abilityId="kaioken"
      label={forms.kaioken ? "KAIOKEN ON" : "KAIOKEN"}
      accent={KAIOKEN_ACCENT}
      ready
      remaining={0}
      disabled={disabled || !kaiokenUsable}
      onClick={kaiokenPress}
    />
  );
}
