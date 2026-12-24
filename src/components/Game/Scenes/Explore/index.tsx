import { usePlayer } from "@/contexts/PlayerContext";
import { useGameControls } from "@/contexts/GameControlsContext";
import { useLatestRef } from "@/hooks/useLatestRef";
import { useStableCallback } from "@/hooks/useStableCallback";
import { useGameLayout } from "@/hooks/game/useGameLayout";
import { SmoothCamera } from "@/components/Game/Map/SmoothCamera";
import { useExplorePet } from "@/hooks/scene/pet/useExplorePet";
import { usePetFollower } from "@/hooks/scene/pet/usePetFollower";
// import { LevelSteps } from "@/components/Game/LevelSteps";
import { useDialogue } from "@/hooks/interaction/useDialogue";
import { useNpcDialogueHints } from "@/hooks/scene/npcDialogueHints/useNpcDialogueHints";
import { useSceneDialogue } from "@/hooks/interaction/useSceneDialogue";
import { useGoodPowderEncounter } from "@/hooks/interaction/goodPowderEncounter/useGoodPowderEncounter";
import { useSansTalking } from "@/hooks/interaction/useSansTalking";
import { useEffect, useMemo, useRef, useState } from "react";

import { useSceneNavigation } from "@/hooks/scene/useNavigation";
import { useSceneSetup } from "@/hooks/scene/setup/useSetup";
import { useSceneControls } from "@/hooks/scene/useControls";
import { useSceneInteraction } from "@/hooks/scene/interaction/useInteraction";
import { useSceneAudio } from "@/hooks/scene/useAudio";
import { useSceneLayers } from "@/hooks/scene/sceneLayers/useSceneLayers";
import { useSceneTombstones } from "@/hooks/tombstone/useSceneTombstones";
import { useLocation } from "react-router";
import { useTransitionCtx } from "@/contexts/Transition/TransitionContext";
import { getTileInFront } from "@/utils/getTileInFront";
import { isNpcInFront } from "@/utils/isNpcInFront";
import { saveGame } from "@/services/save/saveService";
import { useInventory } from "@/contexts/Navbar/InventoryContext";
import { useQuests } from "@/contexts/Navbar/QuestContext";
import { useFlags } from "@/contexts/FlagContext";
import { useGroundItems } from "@/contexts/Item/GroundItemContext";
import {
  getSceneMemory,
  hasSeenSceneMemory,
  markSceneMemorySeen,
} from "@/utils/sceneMemory";
import {
  SCENE_MEMORY_WALKS,
  type SceneMemoryWalkTarget,
} from "@/data/dialogues/sceneMemories";
import { useIdleEmote } from "@/hooks/scene/useIdleEmote";
import { useAutoWalk } from "@/hooks/scene/autoWalk/useAutoWalk";
import { useRickPrimeEncounter } from "@/hooks/scene/rickPrime/useRickPrimeEncounter";
import type { ExploreSceneComponentProps } from "./types";
import { ExploreWorldEntities } from "./components/WorldEntities";
import { DayTint } from "./components/DayTint";
import { Footsteps } from "./components/Footsteps";
import { ExplorePlayerLayer } from "./components/PlayerLayer";
import { ExploreOverlays } from "./components/ExploreOverlays";
import { ExploreLootBagOverlay } from "./components/LootBagOverlay";

export function ExploreScene({
  map,
  heightMap,
  dialogueData = [],
  initialPosition,
  npcs = [],
  plates = [],
  audio,
  transitions,
  onInteract,
  autoStartDialogue,
  onFinish,
  nextRoute,
  className,
  setPopup,
  popup,
  questHighlightTiles,
  questNpcPositions,
  questDirection,
  itemPickupTiles,
  interactionKeys,
  interactionLabels,
  tileDialogues,
  npcOverlays,
  cameraTargetOverride,
  cutscene,
  background,
  backgroundSize,
  scaleFix,
  tombstoneLocationId,
  renderWorld,
  portalCutscene,
}: ExploreSceneComponentProps) {
  const {
    player,
    playerClass,
    setMap,
    setHeightMap,
    setPosition,
    setMode,
    setPlayer,
  } = usePlayer();
  const { pushControls } = useGameControls();
  const { navigateWithFade } = useTransitionCtx();
  const location = useLocation();
  const { items, addItem } = useInventory();
  const { quests } = useQuests();
  const { flags } = useFlags();
  const { setCurrentLocationId } = useGroundItems();
  const lastPage = (location.state as { from?: string } | null)?.from;

  useEffect(() => {
    saveGame({
      lastRoute: location.pathname,
      inventory: items,
      quests,
      playerClass,
      character: player.character,
    });
  }, [location.pathname, items, quests, playerClass, player.character]);

  useEffect(() => {
    setCurrentLocationId(location.pathname);
    return () => setCurrentLocationId(null);
  }, [location.pathname, setCurrentLocationId]);

  const [cutsceneActive, setCutsceneActive] = useState(false);
  const cutsceneDoneRef = useRef(false);

  const finishScene = () => {
    setTimeout(() => {
      if (onFinish) onFinish();

      if (nextRoute) {
        navigateWithFade(nextRoute, { state: { from: location.pathname } });
      }
    }, 0);
  };

  /**
   * Estável porque é o `onFinish` de `useDialogue`: uma identidade nova por
   * render recriava `finish`/`next`/`dialogueSystem` e religava os efeitos que
   * dependem do sistema de diálogo a cada passo do jogador.
   */
  const handleFinish = useStableCallback(() => {
    if (cutscene) {
      cutsceneDoneRef.current = false;
      setCutsceneActive(true);
      return;
    }
    finishScene();
  });

  const handleCutsceneEnd = () => {
    if (cutsceneDoneRef.current) return;
    cutsceneDoneRef.current = true;
    setCutsceneActive(false);
    finishScene();
  };

  const handleCutsceneEndRef = useLatestRef(handleCutsceneEnd);

  useEffect(() => {
    if (!cutsceneActive) return;

    const timeout = setTimeout(() => handleCutsceneEndRef.current(), 4000);
    return () => clearTimeout(timeout);
  }, [cutsceneActive, handleCutsceneEndRef]);

  useEffect(() => {
    if (!cutsceneActive) return;

    const remove = pushControls({
      onUp: () => true,
      onDown: () => true,
      onLeft: () => true,
      onRight: () => true,
      onConfirm: () => true,
      onCancel: () => true,
    });

    return remove;
  }, [cutsceneActive, pushControls]);

  const { resolvedDialogueData, npcContext } = useSceneDialogue(dialogueData);

  const dialogueSystem = useDialogue(resolvedDialogueData, handleFinish);
  const explorePet = useExplorePet({ enabled: !dialogueSystem.isOpen });
  const petTrail = usePetFollower({
    gridX: player.gridX,
    gridY: player.gridY,
    direction: player.direction,
    height: player.height,
  });
  const { play: playSansTalking } = useSansTalking(dialogueSystem.isOpen);
  useIdleEmote({
    emote: player.emote,
    isBusy: dialogueSystem.isOpen || player.mode !== "explore",
  });
  const rickPrime = useRickPrimeEncounter(location.pathname);
  const hasStarted = useRef(false);

  const resolvedNpcs = useMemo(
    () => {
      const base = rickPrime.rickPrimeNpc ? [...npcs, rickPrime.rickPrimeNpc] : npcs;
      return base.map((npc) => {
        const resolvedSrc =
          typeof npc.src === "function"
            ? npc.src({ ...npcContext, dialogueIndex: dialogueSystem.index })
            : npc.src;
        return {
          ...npc,
          src: resolvedSrc,
          size:
            typeof npc.size === "function" ? npc.size(resolvedSrc) : npc.size,
        };
      });
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [
      npcs,
      rickPrime.rickPrimeNpc,
      flags,
      quests,
      items,
      player.character,
      lastPage,
      dialogueSystem.index,
    ],
  );

  const {
    hints: dialogueHints,
    markSceneHeard,
    markNpcHeard,
  } = useNpcDialogueHints({
    route: location.pathname,
    npcs: resolvedNpcs,
    map,
    dialogueData: resolvedDialogueData,
  });

  const resolvedInitialPosition =
    typeof initialPosition === "function"
      ? initialPosition(lastPage) // ⚠️ aqui falta o lastPage ainda
      : initialPosition;

  const resolvedAutoStartDialogue = useMemo(
    () =>
      typeof autoStartDialogue === "function"
        ? autoStartDialogue(npcContext)
        : autoStartDialogue,
    [autoStartDialogue, npcContext],
  );

  const { isReady } = useSceneSetup({
    map,
    heightMap,
    initialPosition: resolvedInitialPosition,
    setMap,
    setHeightMap,
    setPosition,
  });

  const { encounterNpc } = useGoodPowderEncounter({
    map,
    isReady,
    dialogueSystem,
    navigateWithFade,
    locationId: tombstoneLocationId,
  });

  const { tombstones, collectableTombstones, fadingIds, collectAt } =
    useSceneTombstones({
      locationId: tombstoneLocationId,
      onMessage: setPopup,
    });

  const {
    getLootAt,
    collectAll,
    removeItem: removeGroundItem,
    currentLocationId,
  } = useGroundItems();

  const [activeLootBag, setActiveLootBag] = useState<GroundLoot | null>(null);

  useSceneNavigation({
    player,
    transitions,
  });

  useSceneControls({
    pushControls,
    dialogueSystem,
    playSansTalking,
    setMode,
  });

  useSceneInteraction({
    player,
    map,
    dialogueSystem,
    playSansTalking,
    onInteract: (tile, x, y) => {
      const front = getTileInFront(player, map);

      // 🔥 se popup ativo, fecha ao interagir
      if (popup) {
        setPopup?.(null);
        return true;
      }

      // 🔥 verifica NPC na frente (posições fracionadas X.5/Y.5 inclusas)
      const npc = resolvedNpcs.find((n) => isNpcInFront(player, n));

      if (npc?.interaction) {
        npc.interaction(dialogueSystem);
        markNpcHeard(npc);
        return true;
      }

      // 🔥 verifica tileDialogue na frente
      const tileDialogue = tileDialogues?.[`${front.x},${front.y}`];
      if (tileDialogue) {
        dialogueSystem.start(tileDialogue);
        return true;
      }

      // 🔥 verifica lápide na frente (coleta de drops do npc derrotado)
      if (collectAt(front.x, front.y)) {
        return true;
      }

      // 🔥 verifica lootbag no chão na frente
      if (currentLocationId) {
        const lootAtFront = getLootAt(currentLocationId).find(
          (l) => l.x === front.x && l.y === front.y,
        );
        if (lootAtFront) {
          setActiveLootBag(lootAtFront);
          return true;
        }
      }

      // 🔥 verifica placa na frente
      const plate = plates.find(
        (p) => p.gridX === front.x && p.gridY === front.y,
      );

      if (plate?.message) {
        setPopup?.(plate.message);
        return true;
      }

      // fallback
      const handled = onInteract?.(tile, x, y) ?? false;
      // Sem dono, o tile 2 abre o diálogo da cena logo depois deste callback.
      if (!handled && tile === 2) markSceneHeard();
      return handled;
    },
    isReady,
  });

  useSceneAudio({
    audio,
  });

  useEffect(() => {
    if (resolvedAutoStartDialogue && !hasStarted.current) {
      hasStarted.current = true;
      dialogueSystem.start();
      markSceneHeard();
      if (!dialogueSystem.nextSoundSrc) {
        playSansTalking();
      }
    }
  }, [
    resolvedAutoStartDialogue,
    dialogueSystem,
    playSansTalking,
    markSceneHeard,
  ]);

  useEffect(() => {
    if (resolvedAutoStartDialogue) return;

    const route = location.pathname;
    const memory = getSceneMemory(route);
    if (!memory || hasSeenSceneMemory(route)) return;

    markSceneMemorySeen(route);
    dialogueSystem.start(memory, () => {
      const walkIn = SCENE_MEMORY_WALKS[route];
      if (walkIn) setWalkInTarget(walkIn);
    });
    if (!dialogueSystem.nextSoundSrc) {
      playSansTalking();
    }
  }, [
    resolvedAutoStartDialogue,
    location.pathname,
    dialogueSystem,
    playSansTalking,
  ]);

  const [walkInTarget, setWalkInTarget] =
    useState<SceneMemoryWalkTarget | null>(null);

  useAutoWalk({
    active: walkInTarget !== null,
    target: walkInTarget ?? { x: player.gridX, y: player.gridY },
    player,
    setPlayer,
    map,
    heightMap,
    onArrived: () => setWalkInTarget(null),
  });

  useEffect(() => {
    if (!walkInTarget) return;
    const remove = pushControls({
      onUp: () => true,
      onDown: () => true,
      onLeft: () => true,
      onRight: () => true,
      onConfirm: () => true,
      onCancel: () => true,
    });
    return remove;
  }, [walkInTarget, pushControls]);

  /**
   * Memo por dupla razão: `getLootAt` já só muda quando o chão muda, e a
   * identidade estável evita refazer o `filter` a cada render — antes rodava
   * duas vezes por render (hint + JSX).
   */
  const interactionLoot = useMemo(
    () => (currentLocationId ? getLootAt(currentLocationId) : []),
    [getLootAt, currentLocationId],
  );

  const { interactionHint } = useSceneLayers({
    player,
    map,
    heightMap,
    isReady,
    npcs: resolvedNpcs,
    itemPickupTiles,
    plates,
    interactionKeys,
    interactionLabels,
    tileDialogues,
    tombstones: collectableTombstones,
    groundLoots: interactionLoot,
  });

  const {
    TILE_SIZE,
    cameraX,
    cameraY,
    PLAYER_SIZE,
    MAP_COLS,
    MAP_ROWS,
    MAP_WIDTH,
    MAP_HEIGHT,
    containerWidth,
    containerHeight,
  } = useGameLayout(map, scaleFix);

  const finalCameraX = cameraTargetOverride
    ? Math.max(
        0,
        Math.min(
          cameraTargetOverride.x * TILE_SIZE - containerWidth / 2,
          MAP_WIDTH - containerWidth,
        ),
      )
    : cameraX;
  const finalCameraY = cameraTargetOverride
    ? Math.max(
        0,
        Math.min(
          cameraTargetOverride.y * TILE_SIZE - containerHeight / 2,
          MAP_HEIGHT - containerHeight,
        ),
      )
    : cameraY;

  if (!isReady) return null;

  return (
    <div className={className}>
      <SmoothCamera
        TILE_SIZE={TILE_SIZE}
        cols={MAP_COLS}
        rows={MAP_ROWS}
        targetX={finalCameraX}
        targetY={finalCameraY}
        backgroundUrl={background}
        backgroundSize={backgroundSize}
      >
        {renderWorld?.(TILE_SIZE)}

        <ExploreWorldEntities
          resolvedNpcs={resolvedNpcs}
          encounterNpc={encounterNpc}
          rickPrime={rickPrime}
          tombstones={tombstones}
          fadingIds={fadingIds}
          npcOverlays={npcOverlays}
          cutsceneActive={cutsceneActive}
          cutscene={cutscene}
          handleCutsceneEnd={handleCutsceneEnd}
          TILE_SIZE={TILE_SIZE}
          dialogueHints={dialogueSystem.isOpen || portalCutscene ? [] : dialogueHints}
          questNpcPositions={questNpcPositions}
          questHighlightTiles={questHighlightTiles}
          plates={plates}
          itemPickupTiles={itemPickupTiles}
          interactionLoot={interactionLoot}
        />

        {/* <LevelSteps heightMap={heightMap} TILE_SIZE={TILE_SIZE} /> */}

        <DayTint pathname={location.pathname} />

        <Footsteps
          gridX={player.gridX}
          gridY={player.gridY}
          TILE_SIZE={TILE_SIZE}
        />

        <ExplorePlayerLayer
          character={player.character}
          direction={player.direction}
          gridX={player.gridX}
          gridY={player.gridY}
          height={player.height}
          hasPeru={player.hasPeru}
          moving={player.moving}
          emote={player.emote}
          pet={explorePet.pet}
          mounted={explorePet.mounted}
          petTrail={petTrail}
          TILE_SIZE={TILE_SIZE}
          PLAYER_SIZE={PLAYER_SIZE}
          questDirection={questDirection}
          enteringPortal={portalCutscene === "entering"}
        />
      </SmoothCamera>

      {!portalCutscene && (
        <ExploreOverlays
          canMount={explorePet.canMount}
          mounted={explorePet.mounted}
          onToggleMount={explorePet.toggleMount}
          dialogueOpen={dialogueSystem.isOpen}
          interactionHint={interactionHint}
          dialogue={dialogueSystem.dialogue}
          onDialogueSoundEnd={dialogueSystem.next}
          playerX={player.gridX}
          playerY={player.gridY}
        />
      )}

      <ExploreLootBagOverlay
        activeLootBag={activeLootBag}
        currentLocationId={currentLocationId}
        collectAll={collectAll}
        removeGroundItem={removeGroundItem}
        addItem={addItem}
        setActiveLootBag={setActiveLootBag}
      />
    </div>
  );
}
