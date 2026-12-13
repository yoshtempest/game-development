import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useLocation } from "react-router";

import { useTransitionCtx } from "@/contexts/Transition/TransitionContext";
import { usePlayer } from "@/contexts/PlayerContext";
import { useSoundEffects } from "@/contexts/SoundEffectsContext";

import { useCompressedStorage } from "@/hooks/useCompressedStorage";
import { useLatestRef } from "@/hooks/useLatestRef";

import {
  NO_RICK_PRIME_PROGRESS,
  RICK_PRIME_DEFAULT_SCENE_PATH,
  formatRickPrimeDialogue,
  isFemalePlayerCharacter,
  normalizeRickPrimeProgress,
  pickRickPrimeEpisode,
  pickRickPrimeNextScene,
  type RickPrimeProgress,
} from "@/gameRules/npc/rickPrimePodcast";

import { RICK_PRIME_PODCAST } from "@/data/dialogues/rickPrimePodcast";
import { rickPrimeLostPatienceDialogue } from "@/data/dialogues/rickPrimePodcast/lostPatience";
import { RICK_PRIME_PODCAST_KEY } from "@/data/storageKeys";

import { npcPath, playerAbilityPath } from "@/utils/paths";
import type { SceneNPCData } from "@/utils/types/maps/exploreScene";
import type { DialogueSystem } from "@/utils/types/sceneHooks";

/** Rota da luta registrada em `BATTLE_CONFIGS.rickPrime`. */
export const RICK_PRIME_BATTLE_ROUTE = "/battle/rickprime";

const PORTAL_SRC = playerAbilityPath("babidi", "portals", "defaultPortal.webp");

const SPAWN_BY_SCENE: Record<string, Point> = {
  "/jomasioEntrance/one": { gridX: 2, gridY: 7 },
  "/jomasioEntrance/two": { gridX: 2, gridY: 7 },
  "/hall/one": { gridX: 2, gridY: 6 },
  "/cafeteria/one": { gridX: 3, gridY: 6 },
  "/cantina/one": { gridX: 3, gridY: 6 },
  "/playground/one": { gridX: 2, gridY: 6 },
  "/brodi/one": { gridX: 2, gridY: 6 },
  "/library/one": { gridX: 2, gridY: 6 },
};

function getSpawn(scenePath: string): Point {
  return SPAWN_BY_SCENE[scenePath] ?? { gridX: 2, gridY: 6 };
}

type Phase = "idle" | "portal-opening" | "walking" | "entering" | "gone";

type Point = { gridX: number; gridY: number };

function pickPortalPos(origin: Point, player: Point): Point {
  // Tenta posições próximas (diferentes do player e da origem).
  const candidates: Point[] = [
    { gridX: origin.gridX + 2, gridY: origin.gridY },
    { gridX: origin.gridX - 2, gridY: origin.gridY },
    { gridX: origin.gridX, gridY: origin.gridY + 2 },
    { gridX: origin.gridX, gridY: origin.gridY - 2 },
    { gridX: origin.gridX + 2, gridY: origin.gridY + 1 },
    { gridX: origin.gridX - 2, gridY: origin.gridY + 1 },
    { gridX: origin.gridX + 1, gridY: origin.gridY + 2 },
    { gridX: origin.gridX - 1, gridY: origin.gridY - 2 },
  ];

  const valid = candidates.filter(
    (p) =>
      p.gridX >= 0 &&
      p.gridY >= 0 &&
      !(p.gridX === player.gridX && p.gridY === player.gridY) &&
      !(p.gridX === origin.gridX && p.gridY === origin.gridY),
  );

  return valid[0] ?? { gridX: origin.gridX + 1, gridY: origin.gridY };
}

/**
 * Rick Prime na exploração (issue #442): cada conversa é um encontro, que
 * sorteia um episódio inédito do podcast e o marca como ouvido. Quando não
 * sobra episódio, ele perde a paciência e a conversa termina na batalha.
 *
 * Ao terminar de falar (episódio normal), abre um portal próximo, anda até
 * ele, entra e teleporta para outra cena aleatória (persistida no progresso).
 */
export function useRickPrimeEncounter(scenePath: string) {
  const { gridX, gridY } = getSpawn(scenePath);
  const { navigateWithFade } = useTransitionCtx();
  const location = useLocation();
  const { player } = usePlayer();
  const { playSound } = useSoundEffects();

  const [progress, setProgress] = useCompressedStorage<RickPrimeProgress>(
    RICK_PRIME_PODCAST_KEY,
    NO_RICK_PRIME_PROGRESS,
    normalizeRickPrimeProgress,
  );
  const progressRef = useLatestRef(progress);
  const playerPosRef = useLatestRef({ gridX: player.gridX, gridY: player.gridY });
  const playSoundRef = useLatestRef(playSound);

  const [phase, setPhase] = useState<Phase>("idle");
  const [portalPos, setPortalPos] = useState<Point | null>(null);
  const [npcPos, setNpcPos] = useState<Point>({ gridX, gridY });
  const timersRef = useRef<ReturnType<typeof setTimeout>[]>([]);

  const currentLocation =
    progress.locationSceneId ?? RICK_PRIME_DEFAULT_SCENE_PATH;
  const isHere = currentLocation === scenePath && phase !== "gone" && phase !== "entering";

  useEffect(() => {
    return () => {
      for (const t of timersRef.current) clearTimeout(t);
      timersRef.current = [];
    };
  }, []);

  // Se a cena mudar (remount por key) reseta posição local.
  useEffect(() => {
    setNpcPos({ gridX, gridY });
    setPhase("idle");
    setPortalPos(null);
  }, [gridX, gridY, scenePath]);

  const schedule = useCallback((fn: () => void, ms: number) => {
    const t = setTimeout(fn, ms);
    timersRef.current.push(t);
  }, []);

  const startLeaveAnimation = useCallback(() => {
    const origin = { gridX, gridY };
    const portal = pickPortalPos(origin, playerPosRef.current);

    setPortalPos(portal);
    setPhase("portal-opening");
    playSoundRef.current("openPortal");

    // Abre portal, depois anda.
    schedule(() => {
      setPhase("walking");
      setNpcPos(portal);
    }, 500);

    // Chega no portal, entra.
    schedule(() => {
      setPhase("entering");
    }, 1400);

    // Some e teleporta para cena aleatória.
    schedule(() => {
      setPhase("gone");
      setPortalPos(null);
      const nextScene = pickRickPrimeNextScene(scenePath);
      const current = progressRef.current;
      const next: RickPrimeProgress = {
        ...current,
        locationSceneId: nextScene,
      };
      progressRef.current = next;
      setProgress(next);
    }, 1900);
  }, [gridX, gridY, playerPosRef, playSoundRef, schedule, scenePath, progressRef, setProgress]);

  const talk = useCallback(
    (dialogueSystem: DialogueSystem) => {
      if (phase !== "idle") return;

      const current = progressRef.current;
      const episode = pickRickPrimeEpisode(current, RICK_PRIME_PODCAST);
      const isFemale = isFemalePlayerCharacter(player.character);

      const next: RickPrimeProgress = {
        ...current,
        encounters: current.encounters + 1,
        heard: episode ? [...current.heard, episode.id] : current.heard,
      };
      progressRef.current = next;
      setProgress(next);

      if (episode) {
        dialogueSystem.start(formatRickPrimeDialogue(episode.dialogue, isFemale), () => {
          startLeaveAnimation();
        });
        return;
      }

      dialogueSystem.start(formatRickPrimeDialogue(rickPrimeLostPatienceDialogue, isFemale), () => {
        navigateWithFade(RICK_PRIME_BATTLE_ROUTE, {
          state: { battleOrigin: location.pathname },
        });
      });
    },
    [
      phase,
      player.character,
      progressRef,
      setProgress,
      navigateWithFade,
      location.pathname,
      startLeaveAnimation,
    ],
  );

  const rickPrimeNpc = useMemo<SceneNPCData | null>(() => {
    if (!isHere) return null;
    return {
      id: "rickPrime",
      gridX: npcPos.gridX,
      gridY: npcPos.gridY,
      src: npcPath("/rickPrime/default.webp"),
      interaction: talk,
    };
  }, [isHere, npcPos.gridX, npcPos.gridY, talk]);

  return { rickPrimeNpc, portalPos, portalSrc: PORTAL_SRC, phase, isHere };
}
