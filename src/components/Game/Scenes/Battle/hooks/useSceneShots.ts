import { useCallback, useEffect, useRef } from "react";
import type { ComponentProps, RefObject } from "react";

import { SceneShotStore } from "@/hooks/battle/highlight/sceneShotStore";
import { useLatestRef } from "@/hooks/useLatestRef";
import type { ReplayFrame } from "@/utils/types/replay";
import type { BattleSceneChrome } from "../components/SceneChrome";
import type { BattleWorld } from "../components/World";
import {
  captureSceneShot,
  type SceneShotData,
} from "../components/SceneShot/capture";

type Params = {
  /** A gravação chama a cada quadro guardado. */
  onReplayFrameRef: RefObject<((frame: ReplayFrame) => void) | null>;
  chromeProps: ComponentProps<typeof BattleSceneChrome>;
  worldProps: ComponentProps<typeof BattleWorld>;
  /** Treino não tem destaque. */
  enabled: boolean;
};

/** Guarda a cena desenhada em cada quadro da gravação, para o destaque. */
export function useSceneShots({
  onReplayFrameRef,
  chromeProps,
  worldProps,
  enabled,
}: Params) {
  const storeRef = useRef(new SceneShotStore<SceneShotData>());
  const propsRef = useLatestRef({ chromeProps, worldProps });

  useEffect(() => {
    if (!enabled) return;
    const store = storeRef.current;
    onReplayFrameRef.current = (frame) => {
      const { chromeProps: chrome, worldProps: world } = propsRef.current;
      store.add(frame, captureSceneShot(chrome, world, Date.now()));
    };
    return () => {
      onReplayFrameRef.current = null;
      store.clear();
    };
  }, [enabled, onReplayFrameRef, propsRef]);

  return useCallback(
    (frame: ReplayFrame) => storeRef.current.get(frame),
    [],
  );
}
