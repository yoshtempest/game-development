import { ArrowUp, Medal } from "lucide-react";
import { getProfessionXPToNextLevel } from "@/gameRules/professions/proficiency";
import styles from "./styles.module.css";

type Props = {
  professionName: string;
  displayLevel: number;
  displayPct: number;
  showArrow: boolean;
};

export function XpBar({
  professionName,
  displayLevel,
  displayPct,
  showArrow,
}: Props) {
  const xpNeeded = getProfessionXPToNextLevel(displayLevel);

  return (
    <div className={styles.container}>
      <div className="barNotification">
        <div
          className={styles.fill}
          style={{ width: `${Math.min(100, displayPct)}%` }}
        />
        <span className="labelNotification">
          {professionName} Nv.{displayLevel} —{" "}
          {Math.round(xpNeeded > 0 ? (displayPct / 100) * xpNeeded : 0)}/
          {xpNeeded} XP
        </span>
      </div>
      <div className={styles.icon}>
        <Medal size={20} />
      </div>
      {showArrow && (
        <div className={styles.arrow}>
          <ArrowUp size={20} />
        </div>
      )}
    </div>
  );
}
