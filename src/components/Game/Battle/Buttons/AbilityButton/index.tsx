import type { Props } from "./types";
import { CooldownOverlay } from "@/components/Game/Battle/Overlay/Cooldown";
import { ReadyBurst } from "./ReadyBurst";
import { useCooldownReturn } from "./useCooldownReturn";
import { getAbilityClass, getBaseClasses, getButtonStyle } from "./helpers";
import {
  AbilityLabel,
  CooldownBadge,
  CostBadge,
  CountBadges,
} from "./parts";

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

// Legado: o container de combo usa esta classe literal, fora do CSS module.
const COMBO_CONTAINER_CLASS = '$c("container")';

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
  const charges = extraProps?.charges as number | undefined;

  if (type === "hold") {
    return (
      <button
        className={baseClasses}
        disabled={locked}
        title={title}
        style={{ ...inlineStyle, touchAction: "none" }}
        onPointerDown={(e) => {
          if (locked) return;
          e.preventDefault();
          e.currentTarget.setPointerCapture(e.pointerId);
          onPress?.();
        }}
        onPointerUp={(e) => {
          if (e.currentTarget.hasPointerCapture(e.pointerId)) {
            e.currentTarget.releasePointerCapture(e.pointerId);
          }
          onRelease?.();
        }}
        onPointerCancel={onRelease}
      >
        {valueText && (
          <span className={getAbilityClass("value", customClasses)}>
            {valueText}
          </span>
        )}
        <AbilityLabel
          icon={icon}
          text={label ?? name?.toUpperCase()}
          customClasses={customClasses}
        />
        <CostBadge
          type={type}
          costText={costText}
          valueText={valueText}
          customClasses={customClasses}
        />
        {renderExtra?.beforeLabel}
      </button>
    );
  }

  if (type === "combo") {
    return (
      <div className={`${COMBO_CONTAINER_CLASS} ${className ?? ""}`}>
        <button
          className={getAbilityClass("button", customClasses)}
          onPointerDown={onClick}
        >
          {icon}
        </button>
      </div>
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
