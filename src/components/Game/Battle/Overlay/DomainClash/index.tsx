import { useEffect, useState } from "react";
import type { DomainClashState } from "@/hooks/battle/pvp/usePvpDomainClash";
import { DOMAIN_CLASH_MS } from "@/hooks/battle/pvp/usePvpDomainClash";
import styles from "./styles.module.css";

type Props = {
  clash: DomainClashState;
  playerId: string;
  onMash: () => void;
};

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

  const remainingMs =
    clash.phase === "active" && clash.endsAt ? Math.max(0, clash.endsAt - now) : 0;
  const remaining = Math.ceil(remainingMs / 1000);

  return (
    <div className={styles.overlay} role="dialog" aria-label="Choque de domínios">
      <div className={styles.backdrop} />

      <div className={styles.stage}>
        <section
          className={`${styles.panel} ${styles.panelTop}`}
          style={{ ["--clash-accent" as string]: left.accent }}
          aria-label={`Domínio de ${left.name}`}
        >
          <div className={styles.panelTint} />
          {left.art ? (
            <img className={`${styles.art} ${styles.artTop}`} src={left.art} alt={left.name} draggable={false} />
          ) : null}
          <div className={`${styles.sideInfo} ${styles.sideInfoTop}`}>
            <span className={styles.sideName}>{left.name}</span>
            <strong className={styles.sideScore}>{leftScore}</strong>
          </div>
        </section>

        <section
          className={`${styles.panel} ${styles.panelBottom}`}
          style={{ ["--clash-accent" as string]: right.accent }}
          aria-label={`Domínio de ${right.name}`}
        >
          <div className={styles.panelTint} />
          {right.art ? (
            <img className={`${styles.art} ${styles.artBottom}`} src={right.art} alt={right.name} draggable={false} />
          ) : null}
          <div className={`${styles.sideInfo} ${styles.sideInfoBottom}`}>
            <span className={styles.sideName}>{right.name}</span>
            <strong className={styles.sideScore}>{rightScore}</strong>
          </div>
        </section>

        <div className={styles.diagonalDivider} aria-hidden="true" />
      </div>

      <div className={styles.hud}>
        <div className={styles.title}>Choque de Domínios</div>
        <div className={styles.timer}>{clash.phase === "active" ? `${remaining}s` : "..."}</div>
        <div className={styles.hint}>Pressione o botão de domínio repetidamente!</div>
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
