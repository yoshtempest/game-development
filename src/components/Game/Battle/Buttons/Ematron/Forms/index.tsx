import { GenericAbilityButton } from "@/components/Game/Battle/Buttons/GenericAbilityButton";
import type { EmatronFormsApi } from "@/hooks/battle/player/characters/ematron/forms/types";

type Props = {
  api: EmatronFormsApi;
  disabled: boolean;
};

const SSJ_ACCENT = "#ffd21f";
const KAIOKEN_ACCENT = "#ff3b2f";

export function EmatronSsjButton({ api, disabled }: Props) {
  const { forms, ssjActiveSeconds, ssjUsable, ssjRemaining, ssjPress } = api;
  return (
    <GenericAbilityButton
      characterId="ematron"
      abilityId="ssj"
      // Transformado, o botão vira o relógio da forma.
      label={forms.ssj ? `SSJ ${ssjActiveSeconds}s` : "SSJ"}
      accent={SSJ_ACCENT}
      ready={ssjRemaining <= 0}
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
