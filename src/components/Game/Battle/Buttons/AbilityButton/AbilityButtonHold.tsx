import type { CSSProperties } from "react";
import type { Props } from "./types";
import { AbilityLabel, CostBadge } from "./parts";
import { getAbilityClass } from "./helpers";

type HoldProps = Pick<
  Props,
  | "type"
  | "title"
  | "valueText"
  | "icon"
  | "label"
  | "name"
  | "customClasses"
  | "costText"
  | "renderExtra"
  | "onPress"
  | "onRelease"
> & {
  locked: boolean;
  baseClasses: string;
  inlineStyle: CSSProperties;
};

/** Variante `hold`: pointer capture para habilidades de pressionar e segurar. */
export function AbilityButtonHold({
  type,
  title,
  valueText,
  icon,
  label,
  name,
  customClasses,
  costText,
  renderExtra,
  onPress,
  onRelease,
  locked,
  baseClasses,
  inlineStyle,
}: HoldProps) {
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
