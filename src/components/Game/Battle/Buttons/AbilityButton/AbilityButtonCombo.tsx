import type { Props } from "./types";
import { getAbilityClass } from "./helpers";

// Legado: o container de combo usa esta classe literal, fora do CSS module.
const COMBO_CONTAINER_CLASS = '$c("container")';

type ComboProps = Pick<Props, "className" | "customClasses" | "icon" | "onClick">;

/** Variante `combo`: botão sem cooldown, apenas visual/pointerdown. */
export function AbilityButtonCombo({
  className,
  customClasses,
  icon,
  onClick,
}: ComboProps) {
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
