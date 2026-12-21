import { useCallback, useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router";

import { useInventory } from "@/contexts/Navbar/InventoryContext";
import { usePlayerActions } from "@/contexts/PlayerContext";
import { useLatestRef } from "@/hooks/useLatestRef";
import { useQuestActions } from "@/hooks/quest/useQuestActions";
import { useFlags } from "@/contexts/FlagContext";
import { useClassSelection } from "@/hooks/menu/useClassSelection";
import { createPcsRoom } from "@/interactions/pcsRoom";
import type { MessageCardConfig } from "@/utils/types/interaction";
import { useEffect } from "react";

/** Estado, seletor de classe e mapa de interações da sala do PC. */
export function usePcRoomInteractions() {
  const navigate = useNavigate();
  const location = useLocation();

  const { setMode } = usePlayerActions();
  const { addItem } = useInventory();
  const { giveQuest, progressQuest } = useQuestActions();
  const { hasFlag, setFlag } = useFlags();

  const [imageSrc, setImageSrc] = useState<string | null>(null);
  const [imageMessage, setImageMessage] = useState<string | null>(null);
  const [imageName, setImageName] = useState<string | null>(null);
  const [imageMusic, setImageMusic] = useState<string | null>(null);

  const [showClassModal, setShowClassModal] = useState(false);
  const [popup, setPopup] = useState<string | null>(null);
  const [messageCardConfig, setMessageCardConfig] =
    useState<MessageCardConfig | null>(null);
  const gotKey = hasFlag("picked_desired_gear");

  /**
   * A interação "Mosquito orquestra ao vivo" pede uma trilha própria; com o
   * modal aberto ela substitui a música da cena, e ao fechar a cena volta a
   * tocar a dela.
   */
  const audioOverride = useMemo<AudioConfig | undefined>(
    () => (imageMusic ? { src: imageMusic } : undefined),
    [imageMusic],
  );

  const { classes, selectedIndex, activateIndex } = useClassSelection(
    showClassModal,
    () => {
      setShowClassModal(false);
      setMode("explore");
      void navigate("/pcroom/two", {
        state: { from: location.pathname },
      });
    },
  );

  const setModeRef = useLatestRef(setMode);

  useEffect(() => {
    if (showClassModal) {
      setModeRef.current("select");
    } else {
      setModeRef.current("explore");
    }
  }, [showClassModal, setModeRef]);

  const interactions = useMemo(
    () =>
      createPcsRoom({
        addItem,
        setPopup,
        gotKey,
        setFlag,
        showMessageCard: (config) => {
          setMessageCardConfig(config);
        },
        showImage: (src, message, name, music) => {
          setImageSrc(src);
          setImageMessage(message ?? null);
          setImageName(name ?? null);
          setImageMusic(music ?? null);
        },
      }),
    [addItem, gotKey, setFlag],
  );

  const closeImage = useCallback(() => {
    setImageSrc(null);
    setImageMessage(null);
    setImageName(null);
    setImageMusic(null);
  }, []);

  const closeMessageCard = useCallback(() => setMessageCardConfig(null), []);

  return {
    popup,
    setPopup,
    interactions,
    gotKey,
    audioOverride,
    showClassModal,
    setShowClassModal,
    classes,
    selectedIndex,
    activateIndex,
    giveQuest,
    progressQuest,
    addItem,
    imageSrc,
    imageMessage,
    imageName,
    closeImage,
    messageCardConfig,
    closeMessageCard,
  };
}
