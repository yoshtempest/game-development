import type { Props } from "./types";
import { useCallback, useEffect, useRef, useState } from "react";

import { useLatestRef } from "@/hooks/useLatestRef";
import { placeLootBags } from "@/gameRules/battle/loot/buildLootBags";
import { BATTLE_LOOT_WINDOW_MS } from "@/data/battle/lootbags";
import type { BattleLootBag, LootBagContents } from "@/utils/types/battle/loot";

import {
  TICK_MS,
  PET_BAG_REACH,
  PET_FETCH_SPEED,
  PICKUP_DELAY_MS,
  speedStep,
  toInitialBag,
  isDropAnimating,
  stepDropAnimation,
  isWithinPickupRadius,
  getNearestOpenBag,
} from "./helpers";

export function useBattleLoot({
  playerX,
  playerY,
  pet,
  setPet,
  isPausedRef,
  onCollect,
  onNotify,
  onDone,
  playSound,
}: Props) {
  const [bags, setBags] = useState<BattleLootBag[]>([]);
  const [isActive, setIsActive] = useState(false);
  const isActiveRef = useRef(false);

  const playerXRef = useLatestRef(playerX);
  const playerYRef = useLatestRef(playerY);
  const petRef = useLatestRef(pet);
  const onCollectRef = useLatestRef(onCollect);
  const onNotifyRef = useLatestRef(onNotify);
  const onDoneRef = useLatestRef(onDone);
  const playSoundRef = useLatestRef(playSound);

  const bagsRef = useLatestRef(bags);

  const doneRef = useRef(false);
  const collectedIdsRef = useRef<Set<number>>(new Set());
  const activeMsRef = useRef(0);
  const lastTickRef = useRef(0);
  const startedAtRef = useRef(0);

  const fetchPhaseRef = useRef<"idle" | "toBag" | "dragBack">("idle");
  const targetBagIdRef = useRef<number | null>(null);

  const start = useCallback(
    (contents: LootBagContents[], spawnX: number, spawnY: number) => {
      doneRef.current = false;
      collectedIdsRef.current = new Set();
      activeMsRef.current = 0;
      fetchPhaseRef.current = "idle";
      targetBagIdRef.current = null;
      const now = Date.now();
      lastTickRef.current = now;
      startedAtRef.current = now;
      setBags(placeLootBags(contents, spawnX, spawnY).map((b) => toInitialBag(b, spawnX, spawnY, now)));
      isActiveRef.current = true;
      setIsActive(true);
    },
    [],
  );

  const collectBag = useCallback(
    (id: number) => {
      if (collectedIdsRef.current.has(id)) return;
      const bag = bagsRef.current.find((b) => b.id === id);
      if (!bag) return;
      collectedIdsRef.current.add(id);
      setBags((prev) => prev.filter((b) => b.id !== id));
      onCollectRef.current(bag.contents);
      onNotifyRef.current(bag.contents, bag.x, bag.y);
      playSoundRef.current("equip");
    },
    [bagsRef, onCollectRef, onNotifyRef, playSoundRef],
  );

  useEffect(() => {
    const interval = setInterval(() => {
      if (!isActiveRef.current || doneRef.current) return;
      if (isPausedRef.current) {
        lastTickRef.current = Date.now();
        return;
      }

      const now = Date.now();
      activeMsRef.current += now - lastTickRef.current;
      lastTickRef.current = now;

      // 0) animação das lootbags saindo do inimigo: sobem em arco e caem no alvo
      if (bagsRef.current.some((b) => isDropAnimating(b, now))) {
        setBags((prev) => prev.map((b) => stepDropAnimation(b, now)));
      }

      const px = playerXRef.current;
      const py = playerYRef.current;
      const step = speedStep(PET_FETCH_SPEED, TICK_MS);

      const pickupReady = Date.now() - startedAtRef.current >= PICKUP_DELAY_MS;

      const openBags = bagsRef.current.filter((b) => b.state === "open");

      // 1) jogador coleta lootbags pisando por cima (após delay inicial)
      if (pickupReady) {
        for (const bag of openBags) {
          if (fetchPhaseRef.current === "dragBack" && targetBagIdRef.current === bag.id) continue;
          if (isWithinPickupRadius(bag, px, py)) collectBag(bag.id);
        }
      }

      if (doneRef.current) return;

      // 2) pet coleta lootbags automaticamente (vai até a lootbag e arrasta) — após delay
      if (pickupReady) {
        const petState = petRef.current;
        if (petState) {
          if (
            fetchPhaseRef.current === "idle" &&
            bagsRef.current.some((b) => b.state === "open")
          ) {
            const target = getNearestOpenBag(bagsRef.current, petState.x, petState.y);
            if (target) {
              targetBagIdRef.current = target.id;
              fetchPhaseRef.current = "toBag";
            }
          }

          if (
            fetchPhaseRef.current === "toBag" &&
            targetBagIdRef.current != null
          ) {
            const targetBag = bagsRef.current.find(
              (b) => b.id === targetBagIdRef.current && b.state === "open",
            );
            if (!targetBag) {
              fetchPhaseRef.current = "idle";
              targetBagIdRef.current = null;
            } else {
              const dx = targetBag.x - petState.x;
              const dy = targetBag.y - petState.y;
              const dist = Math.hypot(dx, dy);
              if (dist <= PET_BAG_REACH) {
                setBags((prev) =>
                  prev.map((b) =>
                    b.id === targetBag.id ? { ...b, state: "beingDragged" } : b,
                  ),
                );
                fetchPhaseRef.current = "dragBack";
                setPet((prev) => (prev ? { ...prev, state: "idle" } : prev));
              } else {
                const nextX =
                  dist <= step ? targetBag.x : petState.x + (dx / dist) * step;
                const nextY =
                  dist <= step ? targetBag.y : petState.y + (dy / dist) * step;
                setPet({
                  ...petState,
                  x: nextX,
                  y: nextY,
                  direction: dx > 0 ? "right" : "left",
                  state: "walk",
                });
              }
            }
          }

          if (
            fetchPhaseRef.current === "dragBack" &&
            targetBagIdRef.current != null
          ) {
            const dragBag = bagsRef.current.find(
              (b) => b.id === targetBagIdRef.current,
            );
            if (dragBag) {
              if (isWithinPickupRadius(dragBag, px, py)) {
                collectBag(dragBag.id);
                fetchPhaseRef.current = "idle";
                targetBagIdRef.current = null;
                setPet((prev) => (prev ? { ...prev, state: "idle" } : prev));
              } else {
                const dx = px - petState.x;
                const dy = py - petState.y;
                const dist = Math.hypot(dx, dy);
                const nextX =
                  dist <= step ? px : petState.x + (dx / dist) * step;
                const nextY =
                  dist <= step ? py : petState.y + (dy / dist) * step;
                setPet({
                  ...petState,
                  x: nextX,
                  y: nextY,
                  direction: dx > 0 ? "right" : "left",
                  state: "walk",
                });
                setBags((prev) =>
                  prev.map((b) =>
                    b.id === dragBag.id ? { ...b, x: nextX, y: nextY } : b,
                  ),
                );
              }
            } else {
              fetchPhaseRef.current = "idle";
              targetBagIdRef.current = null;
            }
          }
        }
      }

      // 3) fim da janela de coleta: concede o restante e finaliza a vitória
      if (activeMsRef.current >= BATTLE_LOOT_WINDOW_MS) {
        doneRef.current = true;
        isActiveRef.current = false;
        if (bagsRef.current.length > 0) {
          for (const bag of bagsRef.current) {
            collectBag(bag.id);
          }
        }
        setBags([]);
        setIsActive(false);
        onDoneRef.current();
      }
    }, TICK_MS);

    return () => clearInterval(interval);
  }, [
    isPausedRef,
    playerXRef,
    playerYRef,
    petRef,
    bagsRef,
    collectBag,
    onDoneRef,
    onNotifyRef,
    setPet,
  ]);

  return { bags, isActive, start };
}
