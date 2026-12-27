import { DomainExpansionButton } from "@/components/Game/Battle/Buttons/DomainExpansion";
import { getActiveAbility } from "@/data/characters/abilities";
import type { getDomainExpansion } from "@/data/characters/domainExpansions";
import { getEnergyName } from "@/gameRules/battle/mana";
import { getDomainExpansionAbilityId } from "@/gameRules/player/abilityUnlock";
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
  battleMana,
  domainLocked,
  domainConfig,
  domainBackground,
  domainClashActive,
  onDomainClashPress,
}: Props) {
  if (domainLocked) return null;

  const { player, domainExpansionPress, domainExpansionUsable } = scene;
  const clashPress = onDomainClashPress ?? domainExpansionPress;
  const click = domainClashActive ? clashPress : domainExpansionPress;

  // O id do slot continua `domainBurst`/`domainExpansion` para o atalho e o
  // espelho; o custo é lido pelo id real do domínio no registro do personagem
  // (ex.: `kartDomain`), que pode diferir desses dois.
  const domainAbilityId = getDomainExpansionAbilityId(player.character);
  const domainAbility = domainAbilityId
    ? getActiveAbility(player.character, domainAbilityId)
    : undefined;
  const energyCost = domainAbility?.cost;
  const energyBlocked =
    !domainClashActive &&
    energyCost != null &&
    battleMana != null &&
    battleMana.playerMana < energyCost;
  const energyReason =
    energyBlocked &&
    energyCost != null &&
    battleMana != null
      ? `${domainConfig.name} custa ${energyCost} de ${getEnergyName(player.character)}; você tem ${Math.floor(battleMana.playerMana)}.`
      : undefined;

  const disabled = domainClashActive
    ? false
    : controlsDisabled || energyBlocked;
  abilitySlotsRef.current.push({
    click,
    disabled,
    hold: false,
    abilityId:
      domainConfig.kind === "mugetsu" ? "domainExpansion" : "domainBurst",
    reason: energyReason,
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
