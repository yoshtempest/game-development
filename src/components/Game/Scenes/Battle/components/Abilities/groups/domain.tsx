import { DomainExpansionButton } from "@/components/Game/Battle/Buttons/DomainExpansion";
import type { getDomainExpansion } from "@/data/characters/domainExpansions";
import type { AbilityGroupProps } from "./types";

type Props = AbilityGroupProps & {
  domainLocked: boolean;
  domainConfig: ReturnType<typeof getDomainExpansion>;
  domainBackground: string | undefined;
  domainClashActive: boolean;
  onDomainClashPress?: () => void;
};

/**
 * Botão único de domínio: a variante da Forma Vastolord substitui o domínio
 * base, não convive com ele. O gate de nível vem do mesmo registro usado pelo
 * atalho e pelo menu de Status; bloqueado, o botão não aparece.
 */
export function DomainGroup({
  scene,
  abilitySlotsRef,
  controlsDisabled,
  domainLocked,
  domainConfig,
  domainBackground,
  domainClashActive,
  onDomainClashPress,
}: Props) {
  if (domainLocked) return null;

  const { domainExpansionPress, domainExpansionUsable } = scene;
  const clashPress = onDomainClashPress ?? domainExpansionPress;
  const click = domainClashActive ? clashPress : domainExpansionPress;
  const disabled = domainClashActive ? false : controlsDisabled;
  abilitySlotsRef.current.push({
    click,
    disabled,
    hold: false,
    abilityId:
      domainConfig.kind === "mugetsu" ? "domainExpansion" : "domainBurst",
  });
  return (
    <DomainExpansionButton
      name={domainConfig.name}
      description={domainConfig.description}
      accent={domainConfig.accent}
      background={domainBackground}
      ready={domainExpansionUsable || domainClashActive}
      disabled={disabled}
      onClick={click}
    />
  );
}
