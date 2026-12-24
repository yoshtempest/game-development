import { useEffect, useCallback } from "react";
import type { ReplayData, ReplayFrame } from "@/utils/types/replay";
import { useLatestRef } from "@/hooks/useLatestRef";
import { useReplayPlayback } from "@/hooks/battle/recording/useReplayPlayback";
import { useReplayViewport } from "@/hooks/battle/recording/useReplayViewport";
import { useGameControlsLayer } from "@/hooks/game/useGameControlsLayer";
import { ReplayViewport } from "@/components/Game/Battle/Replay/Viewport";
import { BattleSceneShot } from "@/components/Game/Scenes/Battle/components/SceneShot";
import type { SceneShotData } from "@/components/Game/Scenes/Battle/components/SceneShot/capture";
import { useKeyHints } from "@/utils/keyBindings";
import styles from "./styles.module.css";

type Props = {
  replay: ReplayData;
  getSceneShot: (frame: ReplayFrame) => SceneShotData | undefined;
  onClose: () => void;
};

export function BattleHighlight({ replay, getSceneShot, onClose }: Props) {
  const { loose } = useKeyHints();
  const playback = useReplayPlayback(replay);
  const viewport = useReplayViewport();

  const onCloseRef = useLatestRef(onClose);

  useGameControlsLayer(
    {
      onUp: () => true,
      onDown: () => true,
      onLeft: () => true,
      onRight: () => true,
      onConfirm: () => {
        onCloseRef.current();
        return true;
      },
    },
    [],
  );

  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if (e.key === "l" || e.key === "L") {
        onCloseRef.current();
      }
    },
    [onCloseRef],
  );

  useEffect(() => {
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [handleKeyDown]);

  useEffect(() => {
    if (playback.playing) return undefined;
    const timeout = setTimeout(() => {
      onCloseRef.current();
    }, 1000);
    return () => clearTimeout(timeout);
  }, [playback.playing, onCloseRef]);

  if (!playback.frame) return null;

  const shot = getSceneShot(playback.frame);
  const vpSize: ReplayViewportSize = {
    width: viewport.width,
    height: viewport.height,
  };

  return (
    <div className={styles.overlay}>
      <div className={styles.outer}>
        <div className={styles.header}>
          <h2>Momento de Maior Dano</h2>
        </div>

        <div ref={viewport.vpRef} className={styles.vp}>
          {shot ? (
            <BattleSceneShot shot={shot} />
          ) : (
            <ReplayViewport
              replay={replay}
              frame={playback.frame}
              viewport={vpSize}
            />
          )}
        </div>

        <div className={styles.progressBar}>
          <div
            className={styles.progressFill}
            style={{ width: `${playback.progress}%` }}
          />
        </div>

        <p className={styles.skipHint}>
          {loose("Pressione L para pular")}
        </p>
      </div>
    </div>
  );
}
