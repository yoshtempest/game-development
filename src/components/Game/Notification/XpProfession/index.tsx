import { useEffect, useRef, useState } from "react";
import { usePlayer } from "@/contexts/PlayerContext";
import { useProfessionProgress } from "@/contexts/Progress/ProfessionProgressContext";
import type { CharacterProficiencies } from "@/utils/types/player/profession";
import { XpBar } from "./XpBar";
import { buildSegments, findChangedProfession, getProfessionName, HIDE_DELAY } from "./helpers";

export function XpProfessionNotification() {
  const { player } = usePlayer();
  const { proficiency } = useProfessionProgress();

  const charProficiencies = proficiency[player.character];

  const prevProficienciesRef = useRef<CharacterProficiencies | null>(null);
  const prevCharacterRef = useRef(player.character);

  const [visible, setVisible] = useState(false);
  const [displayPct, setDisplayPct] = useState(0);
  const [displayLevel, setDisplayLevel] = useState(1);
  const [professionName, setProfessionName] = useState("");
  const [showArrow, setShowArrow] = useState(false);

  const animRef = useRef(0);
  const hideTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (animRef.current) cancelAnimationFrame(animRef.current);
      if (hideTimerRef.current) clearTimeout(hideTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (prevCharacterRef.current !== player.character) {
      prevCharacterRef.current = player.character;
      prevProficienciesRef.current = charProficiencies;
      return;
    }

    const prev = prevProficienciesRef.current;
    if (!prev) {
      prevProficienciesRef.current = charProficiencies;
      return;
    }
    prevProficienciesRef.current = charProficiencies;

    const changed = findChangedProfession(prev, charProficiencies);
    if (!changed) return;

    const oldLevel = changed.before.level;
    const newLevel = changed.after.level;
    const levelsGained = newLevel - oldLevel;

    if (animRef.current) cancelAnimationFrame(animRef.current);
    if (hideTimerRef.current) clearTimeout(hideTimerRef.current);

    const segments = buildSegments(changed);

    let segIdx = 0;
    let segStart = 0;

    setVisible(true);
    setShowArrow(levelsGained > 0);
    setProfessionName(getProfessionName(changed.id));
    setDisplayLevel(segments[0]!.level);
    setDisplayPct(segments[0]!.from);

    function tick(ts: number) {
      if (segStart === 0) segStart = ts;

      const seg = segments[segIdx];
      if (!seg) {
        hideTimerRef.current = setTimeout(() => {
          setVisible(false);
          setShowArrow(false);
        }, HIDE_DELAY);
        return;
      }

      const elapsed = ts - segStart;
      const t = Math.min(elapsed / seg.duration, 1);
      const eased = 1 - (1 - t) * (1 - t) * (1 - t);

      setDisplayPct(seg.from + (seg.to - seg.from) * eased);
      setDisplayLevel(seg.level);

      if (t >= 1) {
        segIdx++;
        segStart = ts;
        if (segIdx >= segments.length) {
          hideTimerRef.current = setTimeout(() => {
            setVisible(false);
            setShowArrow(false);
          }, HIDE_DELAY);
          return;
        }
      }

      animRef.current = requestAnimationFrame(tick);
    }

    animRef.current = requestAnimationFrame(tick);
  }, [charProficiencies, player.character]);

  if (!visible) return null;

  return (
    <XpBar
      professionName={professionName}
      displayLevel={displayLevel}
      displayPct={displayPct}
      showArrow={showArrow}
    />
  );
}
