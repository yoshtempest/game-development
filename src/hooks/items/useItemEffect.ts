import { useLocation, useNavigate } from "react-router";
import { usePlayer } from "@/contexts/PlayerContext";
import { useNavbar } from "@/contexts/Navbar/NavbarContext";
import { useCharacterProgress } from "@/contexts/Progress/CharacterProgressContext";
import { useInventory } from "@/contexts/Navbar/InventoryContext";
import { setPortalGunAiming } from "@/utils/portalGun";
import { ItemService } from "@/services/items/itemService";

type Props = {
  playSFX?: (src: string, volume?: number) => void;
};

/**
 * Adaptador React do ItemService: monta as portas a partir dos contexts
 * e devolve `getEffect` para os consumidores.
 */
export function useItemEffect({ playSFX }: Props) {
  const navigate = useNavigate();
  const location = useLocation();
  const { setMode, player } = usePlayer();
  const { closeNavbar } = useNavbar();
  const { progress, restoreHunger, restoreSleep } = useCharacterProgress();
  const { removeItem } = useInventory();

  function getEffect(itemId: ItemId) {
    const service = new ItemService({
      navigate: (pathname, state) => void navigate(pathname, { state }),
      getLocation: () => location,
      setMode,
      closeNavbar,
      getActiveCharacter: () => player.character,
      getHunger: (character) => progress[character].hunger,
      restoreHunger,
      getSleep: (character) => progress[character].sleep,
      restoreSleep,
      removeItem,
      aimPortalGun: () => setPortalGunAiming(true),
      playSFX,
    });

    return service.getEffect(itemId);
  }

  return { getEffect };
}
