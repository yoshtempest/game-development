import { useEffect, useRef } from "react";

/**
 * Marca os intervalos em que o jogador abriu o menu durante a batalha para
 * descontar o tempo pausado do cronômetro de vitória.
 */
export function useStagePauseTracking(playerMode: PlayerMode) {
  const prevModeRef = useRef(playerMode);
  const pauseStartRef = useRef(0);
  const pauseDurationRef = useRef(0);

  useEffect(() => {
    if (prevModeRef.current !== "menu" && playerMode === "menu") {
      pauseStartRef.current = Date.now();
    } else if (prevModeRef.current === "menu" && playerMode !== "menu") {
      pauseDurationRef.current += Date.now() - pauseStartRef.current;
    }
    prevModeRef.current = playerMode;
  }, [playerMode]);

  return { prevModeRef, pauseStartRef, pauseDurationRef };
}
