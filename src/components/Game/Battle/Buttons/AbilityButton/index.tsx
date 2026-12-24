import type { Props } from "./types";
import { CooldownOverlay } from "@/components/Game/Battle/Overlay/Cooldown";
import { ReadyBurst } from "./ReadyBurst";
import { useCooldownReturn } from "./useCooldownReturn";
import { useMissingArt } from "./useMissingArt";
import { getBaseClasses, getButtonStyle } from "./helpers";
import { AbilityButtonCombo } from "./AbilityButtonCombo";
import { AbilityButtonHold } from "./AbilityButtonHold";
import { CooldownBadge, CostBadge, CountBadges } from "./parts";
import styles from "./styles.module.css";

/**
 * Botão base unificado para todas as habilidades de batalha.
 *
 * Tipos suportados:
 * - `standard`: Habilidade com cooldown (Atomic, GranReyCero, VastolordLaser, etc.)
 * - `hold`: Hold com pointer capture (KiCharge)
 * - `count`: Contador de usos (Portals)
 * - `domain`: Expansão de Domínio (accent + background)
 * - `combo`: Ação de combo (sem cooldown, apenas visual)
 * - `custom`: Totalmente customizado (usa classes do próprio botão)
 */
export function AbilityButton({
  type,
  ready = true,
  remaining = 0,
  disabled = false,
  onClick,
  onPress,
  onRelease,
  count = 0,
  maxCount = 1,
  name,
  accent,
  background,
  icon,
  label,
  title,
  className,
  style,
  cooldownText,
  costText,
  valueText,
  showCooldown = true,
  full = false,
  customClasses,
  renderExtra,
  extraProps,
  image,
  imagePosition = "center",
  imageSize = "cover",
}: Props) {
  const locked = disabled || (type === "standard" && !ready);

  // O overlay/flash só fazem sentido nas habilidades com cooldown de relógio;
  // `useCooldownReturn` fica antes dos returns de `hold`/`combo` para manter a
  // ordem de hooks estável.
  const cooldown = useCooldownReturn({
    active: type === "standard",
    ready,
    remaining,
  });

  const baseClasses = getBaseClasses({
    type,
    ready,
    disabled,
    full,
    className,
    customClasses,
    extraProps,
    locked,
  });
  const inlineStyle = getButtonStyle({
    style,
    image,
    imagePosition,
    imageSize,
    type,
    accent,
    background,
  });
  const missingArt = useMissingArt(inlineStyle.backgroundImage);
  // O nome abre a descrição ("Avalanche: arremessa…"); quem já escreve algo
  // por `renderExtra` não precisa dele.
  const artFallback =
    missingArt && !renderExtra && !cooldown.cooling
      ? (label ?? name ?? title?.split(/[:(]/)[0]?.trim())
      : undefined;
  const charges = extraProps?.charges as number | undefined;

  if (type === "hold") {
    return (
      <AbilityButtonHold
        type={type}
        title={title}
        valueText={valueText}
        icon={icon}
        label={label}
        name={name}
        customClasses={customClasses}
        costText={costText}
        renderExtra={renderExtra}
        onPress={onPress}
        onRelease={onRelease}
        locked={locked}
        baseClasses={baseClasses}
        inlineStyle={inlineStyle}
      />
    );
  }

  if (type === "combo") {
    return (
      <AbilityButtonCombo
        className={className}
        customClasses={customClasses}
        icon={icon}
        onClick={onClick}
      />
    );
  }

  return (
    <button
      type="button"
      className={baseClasses}
      onClick={onClick}
      disabled={locked}
      title={title}
      style={inlineStyle}
    >
      {cooldown.cooling && <CooldownOverlay progress={cooldown.progress} />}
      {cooldown.flash && <ReadyBurst />}
      {artFallback && <span className={styles.artFallback}>{artFallback}</span>}
      {renderExtra?.beforeLabel}
      <CountBadges
        showCount={type === "count"}
        count={count}
        maxCount={maxCount}
        charges={charges}
        customClasses={customClasses}
      />
      {type === "standard" && showCooldown && !ready && !(remaining <= 0) && (
        <CooldownBadge
          text={cooldownText ?? `${remaining.toFixed(1)}s`}
          customClasses={customClasses}
        />
      )}
      <CostBadge
        type={type}
        costText={costText}
        valueText={valueText}
        customClasses={customClasses}
      />
      {renderExtra?.afterLabel}
      {renderExtra?.afterCooldown}
    </button>
  );
}
