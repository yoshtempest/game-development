import { useEffect, useState } from "react";
import type { DomainClashState } from "@/hooks/battle/pvp/usePvpDomainClash";
import { DOMAIN_CLASH_MS } from "@/hooks/battle/pvp/usePvpDomainClash";
import styles from "./styles.module.css";

type Props = {
  clash: DomainClashState;
  playerId: string;
  onMash: () => void;
};

function scorePct(my: number, opponent: number): number {
  const total = my + opponent;
  if (total <= 0) return 50;
  return Math.max(12, Math.min(88, (my / total) * 100));
}

export function DomainClashOverlay({ clash, playerId, onMash }: Props) {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    if (clash.phase !== "active") return;
    const id = window.setInterval(() => setNow(Date.now()), 100);
    return () => window.clearInterval(id);
  }, [clash.phase]);

  if (clash.phase !== "active" && clash.phase !== "resolving") return null;
  const { left, right } = clash;
  if (!left || !right) return null;

  const myIsLeft = left.playerId === playerId;
  const myScore = clash.myScore;
  const oppScore = clash.opponentScore;
  const leftScore = myIsLeft ? myScore : oppScore;
  const rightScore = myIsLeft ? oppScore : myScore;
  const leftPct = scorePct(leftScore, rightScore);

  const remainingMs =
    clash.phase === "active" && clash.endsAt ? Math.max(0, clash.endsAt - now) : 0;
  const remaining = Math.ceil(remainingMs / 1000);

  return (
    <div className={styles.overlay} role="dialog" aria-label="Choque de domínios">
      <div className={styles.split}>
        <div
          className={styles.side}
          style={{
            width: `${leftPct}%`,
            backgroundImage: left.art ? `url(${left.art})` : undefined,
            ["--clash-accent" as string]: left.accent,
          }}
        >
          <div className={styles.sideShade} />
          <div className={styles.sideInfo}>
            <span className={styles.sideName}>{left.name}</span>
            <strong className={styles.sideScore}>{leftScore}</strong>
          </div>
        </div>
        <div
          className={styles.side}
          style={{
            width: `${100 - leftPct}%`,
            backgroundImage: right.art ? `url(${right.art})` : undefined,
            ["--clash-accent" as string]: right.accent,
          }}
        >
          <div className={styles.sideShade} />
          <div className={styles.sideInfo}>
            <span className={styles.sideName}>{right.name}</span>
            <strong className={styles.sideScore}>{rightScore}</strong>
          </div>
        </div>
        <div className={styles.divider} style={{ left: `${leftPct}%` }} />
      </div>

      <div className={styles.hud}>
        <div className={styles.title}>Choque de Domínios</div>
        <div className={styles.timer}>{clash.phase === "active" ? `${remaining}s` : "..."}</div>
        <div className={styles.hint}>
          Pressione o botão de domínio repetidamente!
        </div>
        <button
          type="button"
          className={styles.mashButton}
          onPointerDown={(e) => {
            e.preventDefault();
            onMash();
          }}
        >
          MASH DOMÍNIO
        </button>
        <div className={styles.total}>Duração: {DOMAIN_CLASH_MS / 1000}s</div>
      </div>
    </div>
  );
}
