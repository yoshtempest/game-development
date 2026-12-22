import { useCallback, useEffect, useRef, useState } from "react";
import { useGameControls } from "@/contexts/GameControlsContext";
import { usePlayer } from "@/contexts/PlayerContext";
import { useEquipment } from "@/contexts/Navbar/EquipmentContext";
import { useInventory } from "@/contexts/Navbar/InventoryContext";
import { useMenuSFX } from "@/hooks/menu/useMenuSFX";
import { useLatestRef } from "@/hooks/useLatestRef";
import {
  PROFESSION_WEAPON_TIERS,
  getProfessionWeaponId,
  type ProfessionWeaponConfig,
} from "@/data/professions/weapons";
import { CRAFT_ANIMATION_MS } from "@/data/professions/craftAnimation";
import { canCraft, getMaterialCount } from "@/gameRules/professions/craft";
import type { ProfessionInfo } from "@/utils/types/player/profession";
import {
  PROFESSION_TIER_COUNT,
  canCraftProfessionTier,
  getHighestOwnedProfessionTier,
  isProfessionTierOwned,
} from "./professionDetailHelpers";
import { useProfessionDetailControls } from "./useProfessionDetailControls";

const TIER_COUNT = PROFESSION_TIER_COUNT;

type Props = {
  profession: ProfessionInfo;
  config: ProfessionWeaponConfig;
  onClose: () => void;
};

export function useProfessionDetail({ profession, config, onClose }: Props) {
  const { player } = usePlayer();
  const {
    addDrop,
    isOwned,
    getEquippedItem,
    getQuantity,
    equip,
    upgradeProfessionWeapon,
  } = useEquipment();
  const { items, removeItem } = useInventory();
  const { playMove, playSelect, playClose } = useMenuSFX();
  const { pushControls } = useGameControls();

  const [selectedIndex, setSelectedIndex] = useState(0);
  const [message, setMessage] = useState<string | null>(null);
  /** Tier sendo forjada agora (animação de craft, #757). */
  const [craftingTier, setCraftingTier] = useState<number | null>(null);
  const craftTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const character = player.character;
  const equippedWeaponId = getEquippedItem(character, "weapon")?.id;
  const isOwnedAny = (id: EquipmentId) => isOwned(character, id);
  const count = (id: string) => getMaterialCount(items, id);

  const selectedIndexRef = useLatestRef(selectedIndex);
  const onCloseRef = useLatestRef(onClose);

  function isTierOwned(tierIndex: number): boolean {
    return isProfessionTierOwned(config, tierIndex, isOwnedAny);
  }

  function getHighestOwnedTierIndex(): number {
    return getHighestOwnedProfessionTier(
      config,
      equippedWeaponId,
      isTierOwned,
    );
  }

  function canCraftTier(tierIndex: number): boolean {
    return canCraftProfessionTier(profession, config, tierIndex, count);
  }

  function craftTier(tierIndex: number) {
    if (tierIndex === 0) {
      if (!canCraft(profession.recipe, count)) {
        playClose();
        setMessage("Materiais insuficientes!");
        return;
      }
      for (const [id, qty] of Object.entries(profession.recipe)) {
        for (let i = 0; i < (qty ?? 1); i++) {
          removeItem(id as ItemId);
        }
      }
      addDrop(character, profession.toolId);
      playSelect();
      setMessage(`Ferramenta craftada: ${config.baseName} Comum`);
      return;
    }

    const fromTierIndex = tierIndex - 1;
    const fromTier = PROFESSION_WEAPON_TIERS[fromTierIndex];
    const toTier = PROFESSION_WEAPON_TIERS[tierIndex];
    if (!fromTier || !toTier) return;

    if (!isTierOwned(fromTierIndex)) {
      playClose();
      setMessage(`Você precisa primeiro da versão ${fromTier.label}!`);
      return;
    }

    if (count(config.materialId) < fromTier.materialQty) {
      playClose();
      setMessage(
        `Faltam materiais: ${config.materialName} (${count(config.materialId)}/${fromTier.materialQty})`,
      );
      return;
    }

    for (let i = 0; i < fromTier.materialQty; i++) {
      removeItem(config.materialId);
    }

    const sourceWeaponId = getProfessionWeaponId(config, fromTier.id);
    const wasEquipped = equippedWeaponId === sourceWeaponId;
    const sourceOnlyInEquip =
      wasEquipped && getQuantity(character, sourceWeaponId, 0) === 0;

    if (upgradeProfessionWeapon(character, config, fromTier.id, toTier.id)) {
      if (sourceOnlyInEquip) {
        equip(character, getProfessionWeaponId(config, toTier.id));
      }
    }

    playSelect();
    setMessage(`${config.baseName} ${toTier.label} criada!`);
  }

  const finishCraftRef = useLatestRef(craftTier);

  /**
   * Toca a animação e só então executa o craft, que revalida os materiais.
   * Sem material (ou sem a versão anterior) o craft responde na hora com o
   * motivo. Sair da tela no meio cancela sem gastar nada.
   */
  function startCraft(tierIndex: number) {
    if (craftTimerRef.current) return;
    const canStart =
      !isTierOwned(tierIndex) &&
      canCraftTier(tierIndex) &&
      (tierIndex === 0 || isTierOwned(tierIndex - 1));
    if (!canStart) {
      craftTier(tierIndex);
      return;
    }
    playSelect();
    setCraftingTier(tierIndex);
    craftTimerRef.current = setTimeout(() => {
      craftTimerRef.current = null;
      setCraftingTier(null);
      finishCraftRef.current(tierIndex);
    }, CRAFT_ANIMATION_MS);
  }

  useEffect(() => {
    return () => {
      if (craftTimerRef.current) clearTimeout(craftTimerRef.current);
      craftTimerRef.current = null;
    };
  }, []);

  const craftTierRef = useLatestRef(startCraft);
  const playMoveRef = useLatestRef(playMove);

  /** Clique/toque numa tier: seleciona. */
  const selectTier = useCallback(
    (index: number) => {
      playMoveRef.current();
      setSelectedIndex(index);
    },
    [playMoveRef],
  );

  /** Clique/toque em "Craftar/Evoluir": executa a tier clicada/selecionada. */
  const craftAt = useCallback(
    (index: number) => {
      craftTierRef.current(index);
    },
    [craftTierRef],
  );
  const playCloseRef = useLatestRef(playClose);
  const pushControlsRef = useLatestRef(pushControls);

  useProfessionDetailControls({
    pushControlsRef,
    playMoveRef,
    playCloseRef,
    craftTierRef,
    onCloseRef,
    selectedIndexRef,
    setSelectedIndex,
    tierCount: TIER_COUNT,
  });

  useEffect(() => {
    if (!message) return;
    const timer = setTimeout(() => setMessage(null), 3000);
    return () => clearTimeout(timer);
  }, [message]);

  return {
    selectedIndex,
    message,
    craftingTier,
    isTierOwned,
    getHighestOwnedTierIndex,
    canCraftTier,
    selectTier,
    craftAt,
  };
}
