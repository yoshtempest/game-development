import { useEffect, useRef, useState } from "react";
import type { AnimationEvent } from "react";
import { ComboCard } from "./ComboCard";
import styles from "./styles.module.css";
import type { ComboRank } from "@/utils/types/battle/combo";
import { ONE_THOUSAND_MS } from "@/data/ms";

type Props = {
  count: number;
  rank: ComboRank;
  progress: number;
  nextRank: ComboRank | null;
};

type Phase = "visible" | "exiting" | "hidden";

export function ComboDisplay({ count, rank, progress, nextRank }: Props) {
  const [phase, setPhase] = useState<Phase>(() =>
    count > 0 ? "visible" : "hidden",
  );
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (timerRef.current !== null) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    if (count <= 0) {
      setPhase("hidden");
      return;
    }

    setPhase((prev) =>
      prev === "hidden" || prev === "exiting" ? "visible" : prev,
    );

    timerRef.current = setTimeout(() => {
      setPhase("exiting");
    }, ONE_THOUSAND_MS);
  }, [count]);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) clearTimeout(timerRef.current);
    };
  }, []);

  if (phase === "hidden") return null;

  const exiting = phase === "exiting";

  function handleAnimationEnd(event: AnimationEvent) {
    // O impacto do número também borbulha até aqui.
    if (exiting && event.target === event.currentTarget) {
      setPhase((prev) => (prev === "exiting" ? "hidden" : prev));
    }
  }

  return (
    <div className="navbarClip">
      <div
        className={`${styles.container} ${exiting ? styles.exiting : ""}`}
        onAnimationEnd={handleAnimationEnd}
      >
        <ComboCard
          count={count}
          rank={rank}
          progress={progress}
          nextRank={nextRank}
        />
      </div>
    </div>
  );
}
