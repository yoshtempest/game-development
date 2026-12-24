import { useCallback } from "react";

import { useInventory } from "@/contexts/Navbar/InventoryContext";
import { usePlayer } from "@/contexts/PlayerContext";
import { useCharacterProgress } from "@/contexts/Progress/CharacterProgressContext";
import { useSoundEffects } from "@/contexts/SoundEffectsContext";
import { useToast } from "@/contexts/ToastContext";

import { coinPath } from "@/utils/paths";

/**
 * Compra com kwanzas do personagem em uso. O item entra antes de o dinheiro
 * sair: mochila cheia não pode cobrar. Só a recusa vira aviso: a compra já
 * aparece no saldo e na quantidade, e o aviso cobriria o balcão.
 */
export function useShopPurchase() {
  const { player } = usePlayer();
  const { progress, addCoins } = useCharacterProgress();
  const { addItem, hasSpaceFor } = useInventory();
  const { playSound } = useSoundEffects();
  const { showToast } = useToast();
  const { character } = player;
  const coins = progress[character]?.coins ?? 0;

  const buyItem = useCallback(
    (id: ItemId, price: number): boolean => {
      const deny = (text: string) => {
        playSound("closeMenu");
        showToast({ icon: coinPath("kwanzas.webp"), text, duration: 2400 });
        return false;
      };
      if (coins < price) return deny("Kwanzas insuficientes.");
      if (!hasSpaceFor([{ id, qty: 1 }])) return deny("Mochila cheia.");

      addItem({ id, qty: 1 });
      addCoins(character, -price);
      return true;
    },
    [coins, character, addItem, hasSpaceFor, addCoins, playSound, showToast],
  );

  return { coins, buyItem };
}
