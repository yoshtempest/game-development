import styles from "./styles.module.css";
import { clampProgressPct, useProgressBarAnimation } from "./useProgressBarAnimation";
import { ProgressContent } from "./ProgressContent";
import type { ProgressBarProps } from "./types";

export function ProgressBar({
  value,
  max,
  height = 6,
  color,
  label,
  showText = false,
  className,
  fillClassName,
  barStyle,
  animationId,
  level = 0,
}: ProgressBarProps) {
  const pct = max > 0 ? clampProgressPct((value / max) * 100) : 0;
  const { animPct, showArrow } = useProgressBarAnimation({
    animationId,
    level,
    value,
    max,
  });

  return (
    <div
      className={`${styles.bar} ${className ?? ""}`}
      style={{ height, ...barStyle }}
    >
      {label && <span className={styles.label}>{label}</span>}
      <ProgressContent
        value={value}
        max={max}
        pct={pct}
        animPct={animPct}
        color={color}
        fillClassName={fillClassName}
        showText={showText}
        showArrow={showArrow}
      />
    </div>
  );
}
