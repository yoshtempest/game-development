import type { ReactNode } from "react";
import type { Props } from "./types";
import { getAbilityClass } from "./helpers";

type LabelProps = {
  icon: ReactNode;
  text: ReactNode;
  customClasses?: Props["customClasses"];
};

export function AbilityLabel({ icon, text, customClasses }: LabelProps) {
  return (
    <span
      className={`${getAbilityClass("abilityLabel", customClasses)} ${getAbilityClass("label", customClasses)}`}
    >
      {icon}
      {text}
    </span>
  );
}

type BadgeProps = {
  text: string;
  customClasses?: Props["customClasses"];
};

export function CooldownBadge({ text, customClasses }: BadgeProps) {
  return <span className={getAbilityClass("cooldown", customClasses)}>{text}</span>;
}

type CostProps = {
  type: Props["type"];
  costText?: string;
  valueText?: string;
  customClasses?: Props["customClasses"];
};

/** Hold mostra valor e custo; count mostra só o custo. */
export function CostBadge({ type, costText, valueText, customClasses }: CostProps) {
  if (type === "count" && costText) {
    return <span className={getAbilityClass("cost", customClasses)}>{costText}</span>;
  }
  if (type === "hold" && valueText) {
    return <span className={getAbilityClass("value", customClasses)}>{valueText}</span>;
  }
  if (type === "hold" && costText) {
    return <span className={getAbilityClass("cost", customClasses)}>{costText}</span>;
  }
  return null;
}

type CountProps = {
  showCount: boolean;
  count: number;
  maxCount: number;
  charges: number | undefined;
  customClasses?: Props["customClasses"];
};

export function CountBadges({
  showCount,
  count,
  maxCount,
  charges,
  customClasses,
}: CountProps) {
  return (
    <>
      {showCount && (
        <span className={getAbilityClass("count", customClasses)}>
          {count}/{maxCount}
        </span>
      )}
      {charges && (
        <span className={getAbilityClass("charges", customClasses)}>
          {charges}x
        </span>
      )}
    </>
  );
}
