import { useEffect, useState } from "react";
import { getDayPhase, isOutdoorRoute } from "@/data/scene/ambience";
import styles from "./styles.module.css";

const CHECK_EVERY_MS = 60_000;

type Props = {
  pathname: string;
};

/**
 * Luz do céu sobre o cenário aberto (issue #674): o mesmo mapa serve para
 * manhã, tarde e noite, sem imagem nova. À noite a arte aparece como é.
 */
export function DayTint({ pathname }: Props) {
  const outdoor = isOutdoorRoute(pathname);
  const [phase, setPhase] = useState(() => getDayPhase(new Date()));

  useEffect(() => {
    if (!outdoor) return;
    const id = setInterval(
      () => setPhase(getDayPhase(new Date())),
      CHECK_EVERY_MS,
    );
    return () => clearInterval(id);
  }, [outdoor]);

  if (!outdoor || phase === "night") return null;
  return <div aria-hidden className={`${styles.tint} ${styles[phase]}`} />;
}
