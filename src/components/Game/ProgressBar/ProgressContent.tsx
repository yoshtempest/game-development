import { ArrowUp } from "lucide-react";
import styles from "./styles.module.css";

type Props = {
  value: number;
  max: number;
  pct: number;
  animPct: number | null;
  color?: string;
  fillClassName?: string;
  showText: boolean;
  showArrow: boolean;
};

/** Preenchimento e textos da barra: o container só decide altura e classe. */
export function ProgressContent({
  value,
  max,
  pct,
  animPct,
  color,
  fillClassName,
  showText,
  showArrow,
}: Props) {
  return (
    <>
      <div
        className={`${styles.fill} ${animPct !== null ? styles.animating : ""} ${fillClassName ?? ""}`}
        style={{ width: `${animPct ?? pct}%`, backgroundColor: color }}
      />
      {showText && (
        <span className={styles.text}>
          {value}/{max}
        </span>
      )}
      {showArrow && (
        <span className={styles.arrow}>
          <ArrowUp size={14} />
        </span>
      )}
    </>
  );
}
