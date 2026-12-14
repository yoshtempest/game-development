import type {
  RouteStep,
  FoodPlateEncounterReturn,
  RaparigaState,
} from "./types";
import { useCallback, useEffect, useRef, useState } from "react";
import { useGroundItems } from "@/contexts/Item/GroundItemContext";
import { useInventory } from "@/contexts/Navbar/InventoryContext";
import { usePlayer } from "@/contexts/PlayerContext";
// flags not needed
import { useEquipment } from "@/contexts/Navbar/EquipmentContext";
import { npcPath } from "@/utils/paths";
import { useToast } from "@/contexts/ToastContext";
import { useGameControls } from "@/contexts/GameControlsContext";
import { raparigaDialogue } from "@/data/dialogues/cafeteria/rapariga";
import { raparigaAdoptionCutscene } from "@/data/dialogues/cafeteria/raparigaAdoption";
import type { DialogueSystem } from "@/utils/types/sceneHooks";
import { useLocation } from "react-router-dom";

const FOOD_PLATE_SPOIL_MS = 60_000; // 1 minuto
const RAPARIGA_CHECK_INTERVAL_MS = 2_000; // 5 segundos
const RAPARIGA_SPAWN_CHANCE = 0.05; // 100%
const RAPARIGA_EAT_DURATION_MS = 60_000; // 1 minuto
const STEP_MS = 300; // Igual ao Janderson
const TURN_MS = 300;

export function useFoodPlateEncounter(): FoodPlateEncounterReturn {
  const { player } = usePlayer();
  const { hasItem, removeItem } = useInventory();
  // (flags not used)
  const { getLootAt, removeItem: removeGroundItem } = useGroundItems();
  const { addDrop, isOwned, getEquippedInfo } = useEquipment();
  const { showToast } = useToast();
  const { pushControls } = useGameControls();
  const location = useLocation();

  const [raparigaState, setRaparigaState] = useState<RaparigaState>("idle");
  const [raparigaPos, setRaparigaPos] = useState({ gridX: 0, gridY: 0 });
  const [raparigaSprite, setRaparigaSprite] = useState("");
  const [raparigaFacing, setRaparigaFacing] = useState<
    "left" | "right" | "up" | "down"
  >("down");
  const [raparigaFlipX, setRaparigaFlipX] = useState(false);
  const [showChoiceBox, setShowChoiceBox] = useState(false);
  const [cameraTarget, setCameraTarget] = useState<{
    x: number;
    y: number;
  } | null>(null);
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

  const plateLocationRef = useRef<{
    locationId: string;
    x: number;
    y: number;
  } | null>(null);
  const isProcessingRef = useRef(false);

  const raparigaStateRef = useRef<RaparigaState>("idle");
  raparigaStateRef.current = raparigaState;

  const raparigaPosRef = useRef({ gridX: 0, gridY: 0 });
  raparigaPosRef.current = raparigaPos;

  const walkRouteRef = useRef<() => void>(() => {});

  const walkLeaveRoute = useCallback(() => {
    if (stepIndexRef.current >= routeRef.current.length) {
      // Saiu da tela
      setRaparigaState("idle");
      isProcessingRef.current = false;
      return;
    }

    const step = routeRef.current[stepIndexRef.current];
    if (!step) return;

    setRaparigaPos({ gridX: step.gridX, gridY: step.gridY });
    setRaparigaSprite(npcPath("/rapariga/movingLeft.webp"));
    setRaparigaFacing("left");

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
    // Anda de volta para fora da tela
    const leaveRoute: RouteStep[] = [];
    const currentX = raparigaPosRef.current.gridX;
    const currentY = raparigaPosRef.current.gridY;

    for (let x = Math.floor(currentX); x >= -2; x--) {
      leaveRoute.push({
        gridX: x,
        gridY: currentY,
        ms: STEP_MS,
        facing: "left",
        flipX: false,
      });
    }

    routeRef.current = leaveRoute;
    stepIndexRef.current = 0;
    setRaparigaState("leaving");
    walkLeaveRoute();
  }, [walkLeaveRoute]);

  const onReachedPlate = useCallback(() => {
    // Troca para good.webp
    setRaparigaSprite(npcPath("/rapariga/good.webp"));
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

    // Atualiza sprite baseado na direção e se está movendo
    // (Rapariga só tem movingLeft e movingUp; flipX cuida de espelhar)
    const isMoving = step.ms === STEP_MS;
    const spriteBase =
      step.facing === "right" || step.facing === "left"
        ? isMoving
          ? "movingLeft"
          : "left"
        : isMoving
          ? "movingUp"
          : "up";
    setRaparigaSprite(npcPath(`/rapariga/${spriteBase}.webp`));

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

      // Calcula rota até o prato (estilo Janderson)
      const route: RouteStep[] = [];

      const dx = plateX - startX;
      const dy = plateY - startY;

      if (Math.abs(dx) > Math.abs(dy)) {
        // Movimento horizontal primeiro
        if (dx > 0) {
          route.push({
            gridX: startX,
            gridY: startY,
            ms: TURN_MS,
            facing: "right",
            flipX: true,
          });
          const steps = Math.floor(plateX - startX);
          for (let i = 1; i <= steps; i++) {
            route.push({
              gridX: startX + i,
              gridY: startY,
              ms: STEP_MS,
              facing: "right",
              flipX: true,
            });
          }
        } else {
          route.push({
            gridX: startX,
            gridY: startY,
            ms: TURN_MS,
            facing: "left",
            flipX: false,
          });
          const steps = Math.floor(startX - plateX);
          for (let i = 1; i <= steps; i++) {
            route.push({
              gridX: startX - i,
              gridY: startY,
              ms: STEP_MS,
              facing: "left",
              flipX: false,
            });
          }
        }
        // Depois vertical
        if (dy > 0) {
          route.push({
            gridX: plateX,
            gridY: startY,
            ms: TURN_MS,
            facing: "down",
            flipX: false,
          });
          const steps = Math.floor(plateY - startY);
          for (let i = 1; i <= steps; i++) {
            route.push({
              gridX: plateX,
              gridY: startY + i,
              ms: STEP_MS,
              facing: "down",
              flipX: false,
            });
          }
        } else if (dy < 0) {
          route.push({
            gridX: plateX,
            gridY: startY,
            ms: TURN_MS,
            facing: "up",
            flipX: false,
          });
          const steps = Math.floor(startY - plateY);
          for (let i = 1; i <= steps; i++) {
            route.push({
              gridX: plateX,
              gridY: startY - i,
              ms: STEP_MS,
              facing: "up",
              flipX: false,
            });
          }
        }
      } else {
        // Movimento vertical primeiro
        if (dy > 0) {
          route.push({
            gridX: startX,
            gridY: startY,
            ms: TURN_MS,
            facing: "down",
            flipX: false,
          });
          const steps = Math.floor(plateY - startY);
          for (let i = 1; i <= steps; i++) {
            route.push({
              gridX: startX,
              gridY: startY + i,
              ms: STEP_MS,
              facing: "down",
              flipX: false,
            });
          }
        } else if (dy < 0) {
          route.push({
            gridX: startX,
            gridY: startY,
            ms: TURN_MS,
            facing: "up",
            flipX: false,
          });
          const steps = Math.floor(startY - plateY);
          for (let i = 1; i <= steps; i++) {
            route.push({
              gridX: startX,
              gridY: startY - i,
              ms: STEP_MS,
              facing: "up",
              flipX: false,
            });
          }
        }
        // Depois horizontal
        if (dx > 0) {
          route.push({
            gridX: startX,
            gridY: plateY,
            ms: TURN_MS,
            facing: "right",
            flipX: true,
          });
          const steps = Math.floor(plateX - startX);
          for (let i = 1; i <= steps; i++) {
            route.push({
              gridX: startX + i,
              gridY: plateY,
              ms: STEP_MS,
              facing: "right",
              flipX: true,
            });
          }
        } else if (dx < 0) {
          route.push({
            gridX: startX,
            gridY: plateY,
            ms: TURN_MS,
            facing: "left",
            flipX: false,
          });
          const steps = Math.floor(startX - plateX);
          for (let i = 1; i <= steps; i++) {
            route.push({
              gridX: startX - i,
              gridY: plateY,
              ms: STEP_MS,
              facing: "left",
              flipX: false,
            });
          }
        }
      }

      routeRef.current = route;
      stepIndexRef.current = 0;

      // Começa a andar
      walkRoute();
    },
    [pushControls, walkRoute],
  );

  // Verifica se tem foodPlate no chão (não estragado) a cada 5s
  useEffect(() => {
    const checkForFoodPlate = () => {
      if (raparigaStateRef.current !== "idle" || isProcessingRef.current)
        return;

      const currentLocation =
        (player as { locationId?: string }).locationId ??
        (player as { sceneId?: string }).sceneId ??
        location.pathname;
      if (!currentLocation) return;

      const loots = getLootAt(currentLocation);

      const foodPlateLoot = loots.find((loot) =>
        loot.items.some(
          (item) =>
            item.id === "foodPlate" &&
            item.droppedAt != null &&
            Date.now() - item.droppedAt < FOOD_PLATE_SPOIL_MS,
        ),
      );

      if (foodPlateLoot && Math.random() < RAPARIGA_SPAWN_CHANCE) {
        isProcessingRef.current = true;
        startRaparigaEncounter(foodPlateLoot);
      }
    };

    const interval = setInterval(checkForFoodPlate, RAPARIGA_CHECK_INTERVAL_MS);
    return () => clearInterval(interval);
  }, [getLootAt, location.pathname, startRaparigaEncounter, player]);

  walkRouteRef.current = walkRoute;

  // showChoiceBoxUI removido - ChoiceBox aberta via interactRapariga

  /**
   * Conversa da Rapariga no prato de comida. Quando o jogador dá o segundo
   * prato e ainda não tem o pet, emenda a cutscene de adoção (#476) antes do
   * `addDrop`: o drop dispara o modal de unlock do pet, e ele precisa vir
   * depois da cena, não por cima dela. A posse é lida antes de começar porque
   * o `addDrop` é o que muda esse estado.
   */
  const startRaparigaDialogue = useCallback(
    (dialogueSystem: DialogueSystem) => {
      if (stateTimerRef.current) {
        clearTimeout(stateTimerRef.current);
        stateTimerRef.current = null;
      }
      setRaparigaState("talking");
      shouldUnlockRef.current = false;
      dialogueSystemRef.current = dialogueSystem;

      const dialogues = raparigaDialogue.map((line, idx) => {
        if (idx === 2) {
          return {
            ...line,
            onConfirm: () => {
              setShowChoiceBox(true);
              return false;
            },
          };
        }
        return line;
      });

      const alreadyOwned =
        isOwned(player.character, "pet_rapariga") ||
        getEquippedInfo(player.character, "pet")?.id === "pet_rapariga";

      dialogueSystem.start(dialogues, () => {
        if (!shouldUnlockRef.current) {
          leaveRaparigaRef.current();
          return;
        }
        if (alreadyOwned) {
          addDrop(player.character, "pet_rapariga");
          leaveRaparigaRef.current();
          return;
        }
        dialogueSystem.start(raparigaAdoptionCutscene, () => {
          addDrop(player.character, "pet_rapariga");
          leaveRaparigaRef.current();
        });
      });
    },
    [addDrop, isOwned, getEquippedInfo, player.character],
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

    return () => {
      if (checkTimer) clearInterval(checkTimer);
      if (stateTimer) clearTimeout(stateTimer);
      if (moveTimer) clearTimeout(moveTimer);
    };
  }, []);

  return {
    raparigaState,
    raparigaPos,
    raparigaSprite,
    raparigaFacing,
    raparigaFlipX,
    showChoiceBox,
    handleChoice,
    startRaparigaDialogue,
    cameraTarget,
    blockMovement,
  };
}
