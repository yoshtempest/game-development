import { useCallback, useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router";

import { useInventory } from "@/contexts/Navbar/InventoryContext";
import { useFlags } from "@/contexts/FlagContext";
import { useQuestActions } from "@/hooks/quest/useQuestActions";
import { useAudio } from "@/hooks/audio/useAudio";
import { useLatestRef } from "@/hooks/useLatestRef";
import { resolveAsset } from "@/utils/paths";
import type { MessageCardConfig } from "@/utils/types/interaction";
import { createDirector } from "@/interactions/director";

/**
 * Estado de overlays (popup/imagem/message card), efeito sonoro e o mapa de
 * interações da cena do diretor.
 */
export function useDirectorInteractions() {
  const navigate = useNavigate();
  const location = useLocation();
  const { addItem, hasItem, removeItem, giveItem, npcGiveItem } =
    useInventory();
  const { progressQuest } = useQuestActions();
  const { hasFlag, setFlag } = useFlags();

  const [popup, setPopup] = useState<string | null>(null);
  const [imageSrc, setImageSrc] = useState<string | null>(null);
  const [imageMessage, setImageMessage] = useState<string | null>(null);
  const [imageName, setImageName] = useState<string | null>(null);
  const [messageCardConfig, setMessageCardConfig] =
    useState<MessageCardConfig | null>(null);
  const gotKey = hasFlag("picked_director_key");

  const { sfxVolume } = useAudio();
  const sfxVolumeRef = useLatestRef(sfxVolume);

  const playSFX = useCallback(
    (src: string, volume = 1) => {
      const audio = new Audio(resolveAsset(src));
      audio.volume = volume * (sfxVolumeRef.current / 100);
      audio.play().catch(() => {});
    },
    [sfxVolumeRef],
  );

  const navigateFrom = useCallback(
    (to: string) => {
      void navigate(to, { state: { from: location.pathname } });
    },
    [navigate, location.pathname],
  );

  const interactions = useMemo(
    () =>
      createDirector({
        hasItem,
        addItem,
        removeItem,
        giveItem,
        npcGiveItem,
        navigate: navigateFrom,
        setPopup: (msg) => setPopup(msg),
        showImage: (src, message, name) => {
          setImageSrc(src);
          setImageMessage(message ?? null);
          setImageName(name ?? null);
        },
        showMessageCard: (config) => {
          setMessageCardConfig(config);
        },
        gotKey,
        setFlag,
        hasFlag,
        progressQuest,
        playSFX,
      }),
    [
      hasItem,
      addItem,
      removeItem,
      giveItem,
      npcGiveItem,
      navigateFrom,
      gotKey,
      setFlag,
      hasFlag,
      progressQuest,
      playSFX,
    ],
  );

  const closeImage = useCallback(() => {
    setImageSrc(null);
    setImageMessage(null);
    setImageName(null);
  }, []);

  const closeMessageCard = useCallback(() => setMessageCardConfig(null), []);

  return {
    popup,
    setPopup,
    interactions,
    gotKey,
    imageSrc,
    imageMessage,
    imageName,
    closeImage,
    messageCardConfig,
    closeMessageCard,
  };
}
