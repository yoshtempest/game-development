import { useEffect, useMemo, useState } from "react";

import { useGameControls } from "@/contexts/GameControlsContext";
import { useNavbar } from "@/contexts/Navbar/NavbarContext";
import { useToast } from "@/contexts/ToastContext";
import { useLatestRef } from "@/hooks/useLatestRef";
import { useMenuSFX } from "@/hooks/menu/useMenuSFX";
import { getSlotSummary, startNewGame } from "@/hooks/menu/useSaveHelpers";
import { getActiveSlot, getAvailableSlots } from "@/services/save/slotManager";
import { navbarIconPath } from "@/utils/paths";
import type { HomeMenuOption } from "@/components/Game/Home/Menu";

type Params = {
  onContinue: () => void;
  onMultiplayer: () => void;
  onCredits: () => void;
};

/** Menu da tela inicial (issue #542): continuar, novo jogo, opções e créditos. */
export function useHomeMenu({ onContinue, onMultiplayer, onCredits }: Params) {
  const { pushControls } = useGameControls();
  const { openScreen } = useNavbar();
  const { showToast } = useToast();
  const { playMove, playSelect } = useMenuSFX();
  const [selectedIndex, setSelectedIndex] = useState(0);

  const summary = useMemo(() => getSlotSummary(getActiveSlot()), []);
  const freeSlot = useMemo(() => getAvailableSlots()[0], []);

  const options: HomeMenuOption[] = [
    {
      id: "continue",
      label: "Continuar",
      detail: summary,
      onSelect: onContinue,
    },
    {
      id: "new",
      label: "Novo jogo",
      detail:
        freeSlot === undefined
          ? "Todos os saves estão ocupados"
          : `Começa no Save ${freeSlot + 1}, sem apagar nada`,
      onSelect: () => {
        if (freeSlot !== undefined) {
          startNewGame(freeSlot);
          return;
        }
        showToast({
          icon: navbarIconPath("saves.webp"),
          text: "Apague um save para começar outro jogo.",
        });
        openScreen("saves");
      },
    },
    { id: "multiplayer", label: "Multiplayer", onSelect: onMultiplayer },
    {
      id: "config",
      label: "Configurações",
      onSelect: () => openScreen("config"),
    },
    { id: "credits", label: "Créditos", onSelect: onCredits },
  ];

  const optionsRef = useLatestRef(options);
  const selectedRef = useLatestRef(selectedIndex);
  const playMoveRef = useLatestRef(playMove);
  const playSelectRef = useLatestRef(playSelect);

  useEffect(() => {
    const move = (step: number) => () => {
      const { length } = optionsRef.current;
      playMoveRef.current();
      setSelectedIndex((index) => (index + step + length) % length);
      return true;
    };
    return pushControls({
      onUp: move(-1),
      onDown: move(1),
      onConfirm: () => {
        playSelectRef.current();
        optionsRef.current[selectedRef.current]?.onSelect();
      },
    });
  }, [pushControls, optionsRef, selectedRef, playMoveRef, playSelectRef]);

  return { options, selectedIndex, setSelectedIndex };
}
