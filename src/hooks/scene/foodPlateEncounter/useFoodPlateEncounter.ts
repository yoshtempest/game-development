import type {
  AdoptionCat,
  RouteStep,
  FoodPlateEncounterReturn,
  RaparigaState,
} from "./types";
import { useCallback, useEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";

import { useGroundItems } from "@/contexts/Item/GroundItemContext";
import { useInventory } from "@/contexts/Navbar/InventoryContext";
import { usePlayer } from "@/contexts/PlayerContext";
import { useEquipment } from "@/contexts/Navbar/EquipmentContext";
import { useToast } from "@/contexts/ToastContext";
import { useGameControls } from "@/contexts/GameControlsContext";

import { npcPath } from "@/utils/paths";
import type { DialogueSystem } from "@/utils/types/sceneHooks";

import {
  ADOPTION_CAT_STEPS,
  FOOD_PLATE_SPOIL_MS,
  RAPARIGA_CHECK_INTERVAL_MS,
  RAPARIGA_EAT_DURATION_MS,
  STEP_MS,
  buildAdoptionCatsAtStep,
  buildRaparigaRoute,
  buildLeaveRoute,
  getRaparigaWalkSprite,
} from "./helpers";
import {
  findFreshFoodPlate,
  resolveCurrentLocation,
  shouldSpawnRapariga,
} from "./foodPlateLoot";
import {
  raparigaGoodSprite,
  startRaparigaEncounterDialogue,
} from "./raparigaDialogueFlow";

/** Encontro da Rapariga atraída por um prato de comida deixado no chão. */
export function useFoodPlateEncounter(): FoodPlateEncounterReturn {
  const { player } = usePlayer();
  const { hasItem, removeItem } = useInventory();
  const { getLootAt, removeItem: removeGroundItem } = useGroundItems();
  const { addDrop, isOwned, getEquippedInfo } = useEquipment();
  const { showToast } = useToast();
  const { pushControls } = useGameControls();
  const location = useLocation();

  const [raparigaState, setRaparigaState] = useState<RaparigaState>("idle");
  const [raparigaPos, setRaparigaPos] = useState({ gridX: 0, gridY: 0 });
  const [raparigaSprite, setRaparigaSprite] = useState("");
  const [raparigaFacing, setRaparigaFacing] = useState<"left" | "right" | "up" | "down">("down");
  const [raparigaFlipX, setRaparigaFlipX] = useState(false);
  const [adoptionCats, setAdoptionCats] = useState<AdoptionCat[]>([]);
  const [showChoiceBox, setShowChoiceBox] = useState(false);
  const [cameraTarget, setCameraTarget] = useState<{ x: number; y: number } | null>(null);
  const [blockMovement, setBlockMovement] = useState(false);

  const removeControlsRef = useRef<(() => void) | null>(null);
  const dialogueSystemRef = useRef<DialogueSystem | null>(null);
  const shouldUnlockRef = useRef(false);
  const leaveRaparigaRef = useRef<() => void>(() => {});

  const routeRef = useRef<RouteStep[]>([]);
  const stepIndexRef = useRef(0);
  const checkTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const stateTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const moveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const catsTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const plateLocationRef = useRef<{ locationId: string; x: number; y: number } | null>(null);
  const isProcessingRef = useRef(false);

  const raparigaStateRef = useRef<RaparigaState>("idle");
  raparigaStateRef.current = raparigaState;

  const raparigaPosRef = useRef({ gridX: 0, gridY: 0 });
  raparigaPosRef.current = raparigaPos;

  const walkRouteRef = useRef<() => void>(() => {});

  const startAdoptionCatsAnimation = useCallback(() => {
    if (catsTimerRef.current) clearTimeout(catsTimerRef.current);
    const center = {
      x: raparigaPosRef.current.gridX,
      y: raparigaPosRef.current.gridY,
    };
    let step = 0;
    const tick = () => {
      setAdoptionCats(buildAdoptionCatsAtStep(center, step));
      if (step < ADOPTION_CAT_STEPS) {
        step += 1;
        catsTimerRef.current = setTimeout(tick, STEP_MS);
      } else {
        catsTimerRef.current = null;
      }
    };
    tick();
  }, []);

  const walkLeaveRoute = useCallback(() => {
    if (stepIndexRef.current >= routeRef.current.length) {
      // Saiu da tela
      setRaparigaState("idle");
      setAdoptionCats([]);
      isProcessingRef.current = false;
      return;
    }

    const step = routeRef.current[stepIndexRef.current];
    if (!step) return;

    setRaparigaPos({ gridX: step.gridX, gridY: step.gridY });
    setRaparigaSprite(npcPath("/rapariga/follow/movingRight.webp"));
    setRaparigaFacing("left");
    setAdoptionCats((prev) =>
      prev.map((cat) => ({
        ...cat,
        gridX: cat.gridX - 1,
        flipX: true,
      })),
    );

    stepIndexRef.current++;
    moveTimerRef.current = setTimeout(walkLeaveRoute, step.ms);
  }, []);

  const leaveRapariga = useCallback(() => {
    if (removeControlsRef.current) {
      removeControlsRef.current();
      removeControlsRef.current = null;
    }
    setCameraTarget(null);
    setBlockMovement(false);

    routeRef.current = buildLeaveRoute(raparigaPosRef.current.gridX, raparigaPosRef.current.gridY);
    stepIndexRef.current = 0;
    setRaparigaState("leaving");
    walkLeaveRoute();
  }, [walkLeaveRoute]);

  const onReachedPlate = useCallback(() => {
    // Troca para good.webp
    setRaparigaSprite(raparigaGoodSprite());
    setRaparigaFlipX(false);
    setRaparigaState("eating");
    setCameraTarget(null);
    setBlockMovement(false);
    if (removeControlsRef.current) {
      removeControlsRef.current();
      removeControlsRef.current = null;
    }

    // Remove o prato do chão
    const plate = plateLocationRef.current;
    if (plate) {
      removeGroundItem(plate.locationId, plate.x, plate.y, "foodPlate");
    }

    // Timer de comer (1 minuto) - se não interagir, vai embora
    stateTimerRef.current = setTimeout(() => {
      leaveRapariga();
    }, RAPARIGA_EAT_DURATION_MS);
  }, [removeGroundItem, leaveRapariga]);

  const walkRoute = useCallback(() => {
    if (stepIndexRef.current >= routeRef.current.length) {
      // Chegou no prato
      onReachedPlate();
      return;
    }

    const step = routeRef.current[stepIndexRef.current];
    if (!step) return;

    setRaparigaPos({ gridX: step.gridX, gridY: step.gridY });
    setRaparigaFacing(step.facing);
    setRaparigaFlipX(step.flipX);
    setCameraTarget({ x: step.gridX, y: step.gridY });
    setRaparigaSprite(getRaparigaWalkSprite(step.facing, step.ms === STEP_MS));

    stepIndexRef.current++;

    moveTimerRef.current = setTimeout(() => {
      walkRoute();
    }, step.ms);
  }, [onReachedPlate]);

  const startRaparigaEncounter = useCallback(
    (loot: {
      locationId: string;
      x: number;
      y: number;
      items: Array<{ id: string; droppedAt?: number }>;
    }) => {
      const plateX = loot.x;
      const plateY = loot.y;
      const locationId = loot.locationId;

      plateLocationRef.current = { locationId, x: plateX, y: plateY };

      // Posição inicial da Rapariga (fora da tela)
      const startX = 0.5;
      const startY = 12.5;

      setRaparigaPos({ gridX: startX, gridY: startY });
      setRaparigaSprite(npcPath("/rapariga/default.webp"));
      setRaparigaFacing("down");
      setRaparigaState("walking");
      setCameraTarget({ x: startX, y: startY });
      setBlockMovement(true);
      const removeControls = pushControls({
        onUp: () => true,
        onDown: () => true,
        onLeft: () => true,
        onRight: () => true,
        onConfirm: () => true,
        onCancel: () => true,
      });
      removeControlsRef.current = removeControls;

      routeRef.current = buildRaparigaRoute({ x: startX, y: startY }, { x: plateX, y: plateY });
      stepIndexRef.current = 0;

      // Começa a andar
      walkRoute();
    },
    [pushControls, walkRoute],
  );

  // Verifica se tem foodPlate no chão (não estragado) a cada 5s
  useEffect(() => {
    const checkForFoodPlate = () => {
      if (raparigaStateRef.current !== "idle" || isProcessingRef.current) return;

      const currentLocation = resolveCurrentLocation(
        player as unknown as { locationId?: string; sceneId?: string },
        location.pathname,
      );
      if (!currentLocation) return;

      const foodPlateLoot = findFreshFoodPlate(
        getLootAt(currentLocation),
        Date.now(),
        FOOD_PLATE_SPOIL_MS,
      );

      if (foodPlateLoot && shouldSpawnRapariga()) {
        isProcessingRef.current = true;
        startRaparigaEncounter(foodPlateLoot);
      }
    };

    const interval = setInterval(checkForFoodPlate, RAPARIGA_CHECK_INTERVAL_MS);
    return () => clearInterval(interval);
  }, [getLootAt, location.pathname, startRaparigaEncounter, player]);

  walkRouteRef.current = walkRoute;

  /**
   * Conversa da Rapariga no prato de comida. Quando o jogador dá o segundo
   * prato e ainda não tem o pet, emenda a cutscene de adoção (#476) antes do
   * `addDrop`: o drop dispara o modal de unlock do pet, e ele precisa vir
   * depois da cena, não por cima dela. A posse é lida antes de começar porque
   * o `addDrop` é o que muda esse estado.
   */
  const startRaparigaDialogue = useCallback(
    (dialogueSystem: DialogueSystem) => {
      startRaparigaEncounterDialogue({
        dialogueSystem,
        dialogueSystemRef,
        character: player.character,
        shouldUnlockRef,
        clearStateTimer: () => {
          if (stateTimerRef.current) {
            clearTimeout(stateTimerRef.current);
            stateTimerRef.current = null;
          }
        },
        setRaparigaState,
        setShowChoiceBox,
        isOwned,
        getEquippedInfo,
        addDrop,
        leaveRapariga: () => leaveRaparigaRef.current(),
        onAdoptionStart: startAdoptionCatsAnimation,
      });
    },
    [
      addDrop,
      isOwned,
      getEquippedInfo,
      player.character,
      startAdoptionCatsAnimation,
    ],
  );

  const handleChoice = useCallback(
    (choice: "dar denovo" | "não quero dar") => {
      setShowChoiceBox(false);
      const ds = dialogueSystemRef.current;

      if (choice === "dar denovo") {
        if (hasItem("foodPlate")) {
          removeItem("foodPlate");
          shouldUnlockRef.current = true;
          ds?.next();
        } else {
          // Toast: não tem comida
          showToast({
            icon: "/assets/items/foodPlate.webp",
            text: "Você não possui o prato de comida para dar denovo",
          });
          shouldUnlockRef.current = false;
          ds?.skip();
          leaveRaparigaRef.current();
        }
      } else {
        shouldUnlockRef.current = false;
        ds?.skip();
        leaveRaparigaRef.current();
      }
    },
    [hasItem, removeItem, showToast],
  );

  // keep ref in sync
  useEffect(() => {
    leaveRaparigaRef.current = leaveRapariga;
  }, [leaveRapariga]);

  // Cleanup
  useEffect(() => {
    const checkTimer = checkTimerRef.current;
    const stateTimer = stateTimerRef.current;
    const moveTimer = moveTimerRef.current;
    const catsTimer = catsTimerRef.current;

    return () => {
      if (checkTimer) clearInterval(checkTimer);
      if (stateTimer) clearTimeout(stateTimer);
      if (moveTimer) clearTimeout(moveTimer);
      if (catsTimer) clearTimeout(catsTimer);
    };
  }, []);

  return {
    raparigaState,
    raparigaPos,
    raparigaSprite,
    raparigaFacing,
    raparigaFlipX,
    adoptionCats,
    showChoiceBox,
    handleChoice,
    startRaparigaDialogue,
    cameraTarget,
    blockMovement,
  };
}
