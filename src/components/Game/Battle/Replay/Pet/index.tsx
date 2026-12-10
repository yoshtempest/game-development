import { useState } from "react";
import { getSpritePath } from "@/utils/npc/getSpritePath";
import {
  isPetFollowSpritePath,
  petBattleFollowSpritePath,
  petFallbackImagePath,
} from "@/utils/character/petVisuals";
import type { ReplayData } from "@/utils/types/replay";
import styles from "@/components/Game/Battle/Replay/styles.module.css";

type Props = {
  frame: ReplayData["frames"][number];
  tileSize: number;
};

export function ReplayPet({ frame, tileSize }: Props) {
  const [failed, setFailed] = useState<ReadonlySet<string>>(() => new Set());

  if (!frame.petType || frame.petx == null || frame.pety == null) {
    return null;
  }

  // O replay usa a mesma cadeia do pet em batalha: follow/ (arte que acompanha
  // o jogador), depois a arte de batalha e, por fim, o default do pet.
  const candidates = [
    petBattleFollowSpritePath(
      frame.petType,
      frame.petdir ?? "right",
      frame.petst ?? "idle",
    ),
    getSpritePath(frame.petType, frame.petst ?? "idle", 1),
    petFallbackImagePath(frame.petType),
  ];
  const petSrc = candidates.find((candidate) => !failed.has(candidate));
  if (petSrc == null) return null;

  const isPetArt =
    isPetFollowSpritePath(petSrc) || petSrc.endsWith("/default.webp");
  const flipX = isPetArt
    ? frame.petdir === "left"
      ? -1
      : 1
    : frame.petdir === "right"
      ? -1
      : 1;

  return (
    <img
      loading="lazy"
      decoding="async"
      src={petSrc}
      onError={() =>
        setFailed((prev) => {
          if (prev.has(petSrc)) return prev;
          const next = new Set(prev);
          next.add(petSrc);
          return next;
        })
      }
      className={styles.sprite}
      style={{
        width: tileSize * 0.8,
        height: tileSize * 0.8,
        objectFit: isPetArt ? "contain" : undefined,
        objectPosition: isPetArt ? "bottom center" : undefined,
        left: frame.petx,
        top: frame.pety,
        transform: `translate(-50%, -100%) scaleX(${flipX})`,
        zIndex: 7,
      }}
    />
  );
}
