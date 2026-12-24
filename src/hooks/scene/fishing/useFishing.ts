import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import { useEquipment } from "@/contexts/Navbar/EquipmentContext";
import { useInventory } from "@/contexts/Navbar/InventoryContext";
import { useProfessionBadge } from "@/contexts/Navbar/ProfessionBadgeContext";
import { usePlayer } from "@/contexts/PlayerContext";
import { useProfessionProgress } from "@/contexts/Progress/ProfessionProgressContext";
import { useSoundEffects } from "@/contexts/SoundEffectsContext";
import { useTransitionCtx } from "@/contexts/Transition/TransitionContext";

import {
  useEquippedWeaponId,
  useHasToolEquipped,
} from "@/hooks/interaction/useHasToolEquipped";
import { useStableCallback } from "@/hooks/useStableCallback";

import { FishingService, type FishingCastResult } from "@/services/fishing/fishingService";
import { InventoryService } from "@/services/inventory";
import { rollFishGather } from "@/gameRules/professions/fish";
import { getNextBait, rollBaitDig } from "@/gameRules/professions/bait";
import { rollProfessionMaterial } from "@/gameRules/professions/weapon";
import { FISHING_BATTLE_ROUTES, FISHING_PET_ID } from "@/data/battle/fishing";
import { ITEMS } from "@/data/items";
import { getBestFishes } from "@/data/professions/fishLevels";
import { BAIT_EFFECTS, isBaitId, type BaitId } from "@/data/professions/baits";
import { TOOL_REQUIRED_MESSAGES, gatherResult } from "@/data/messages";
import { THREE_THOUSAND_MS } from "@/data/ms";

type Tile = { x: number; y: number };

/** Mais forte primeiro, para o balde não obrigar a passar por todas. */
const BAITS_BY_QUALITY = Object.keys(BAIT_EFFECTS)
  .filter(isBaitId)
  .sort((a, b) => BAIT_EFFECTS[b].quality - BAIT_EFFECTS[a].quality);

/**
 * Pesca na barragem (issue #40): arremesso, espera de 2 a 7 s e resultado, que
 * pode ser peixe, pet ou um monstro que puxa o jogador para a luta. Andar
 * recolhe a linha e perde a isca.
 */
export function useFishing(setPopup: (message: string | null) => void) {
  const { items, addItem, removeItem } = useInventory();
  const { player } = usePlayer();
  const { addDrop } = useEquipment();
  const { getProficiency, addProficiencyXP } = useProfessionProgress();
  const { showProfessionBadge } = useProfessionBadge();
  const { playSound } = useSoundEffects();
  const { navigateWithFade } = useTransitionCtx();
  const hasTool = useHasToolEquipped();
  const rodId = useEquippedWeaponId();

  const [bobber, setBobber] = useState<Tile | null>(null);
  const [baitId, setBaitId] = useState<BaitId | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastDigRef = useRef(0);
  const service = useMemo(
    () => new FishingService(new InventoryService(Infinity)),
    [],
  );

  const owned = BAITS_BY_QUALITY.filter((id) =>
    items.some((item) => item.id === id),
  );
  const activeBait = baitId && owned.includes(baitId) ? baitId : null;

  const reelIn = useCallback(() => {
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = null;
    setBobber(null);
  }, []);

  const land = useStableCallback((result: FishingCastResult) => {
    reelIn();
    const { character } = player;
    const lines: string[] = [];
    if (result.petCaught) {
      addDrop(character, FISHING_PET_ID);
      lines.push("Um pet veio junto na linha!");
    }

    if (result.outcome.kind === "monster") {
      const route = FISHING_BATTLE_ROUTES[result.outcome.npcType];
      if (route) {
        playSound("chargeAttack");
        navigateWithFade(route);
        return;
      }
    }

    const { level } = getProficiency(character, "fisher");
    const gather = rollFishGather(getBestFishes(level), level);
    if (!gather) return;
    const caught = [...gather.items];
    const material = rodId ? rollProfessionMaterial(rodId) : null;
    if (material) caught.push(material);
    caught.forEach(({ itemId, qty }) => addItem({ id: itemId, qty }));
    if (gather.xpGained > 0) {
      addProficiencyXP(character, "fisher", gather.xpGained);
    }
    showProfessionBadge("fisher");
    lines.unshift(
      gatherResult(
        "Fisgou!",
        caught
          .map(({ itemId, qty }) => `${ITEMS[itemId]?.name ?? itemId} x${qty}`)
          .join(", "),
        gather.xpGained,
        "Pescador",
      ),
    );
    setPopup(lines.join(" "));
  });

  const cast = useStableCallback((tile: Tile) => {
    if (timerRef.current) return;
    if (!hasTool("weapon_fishing_rod")) {
      setPopup(TOOL_REQUIRED_MESSAGES.ROD);
      return;
    }
    const result = service.cast({
      items,
      baitId: activeBait,
      rodId,
      now: new Date(),
    });
    if (result.usedBaitId) removeItem(result.usedBaitId);
    setBobber(tile);
    timerRef.current = setTimeout(() => land(result), result.durationMs);
  });

  const chooseBait = useStableCallback(() => {
    if (owned.length === 0) {
      setPopup("O balde está vazio. Cave a terra fofa para achar iscas.");
      return;
    }
    const next = getNextBait(activeBait, owned);
    setBaitId(next);
    const qty = items.find((item) => item.id === next)?.qty ?? 1;
    setPopup(
      next
        ? `Isca no anzol: ${ITEMS[next].name} (x${qty}).`
        : "Anzol sem isca.",
    );
  });

  const dig = useStableCallback(() => {
    if (Date.now() - lastDigRef.current < THREE_THOUSAND_MS) {
      setPopup("A terra ainda está revirada. Espere um pouco.");
      return;
    }
    lastDigRef.current = Date.now();
    const found = rollBaitDig();
    addItem({ id: found, qty: 1 });
    setPopup(`Você achou: ${ITEMS[found].name}!`);
  });

  // Sair do lugar recolhe a linha; sair da cena limpa o timer.
  useEffect(() => reelIn, [player.gridX, player.gridY, reelIn]);

  return { bobber, cast, chooseBait, dig };
}
