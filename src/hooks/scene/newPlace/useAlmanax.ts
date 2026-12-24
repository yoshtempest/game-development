import { useCallback, useEffect, useRef, useState } from "react";

import { usePlayer } from "@/contexts/PlayerContext";
import { useCharacterProgress } from "@/contexts/Progress/CharacterProgressContext";

import { useLatestRef } from "@/hooks/useLatestRef";

import { slotKey } from "@/services/save/slotManager";
import { getAlmanaxXp } from "@/gameRules/events/almanax";
import { toDayKey } from "@/gameRules/events/mahoragaEvent";
import { ALMANAX_KEY } from "@/data/storageKeys";

const ALREADY_READ =
  "A página de hoje você já leu. Amanhã o Almanax vira outra.";

/**
 * Leitura do dia: entrar no Almanax pela primeira vez na data dá 10% da barra
 * de XP ao personagem em uso. Uma vez por dia por save, não por personagem.
 */
export function useAlmanax() {
  const { player } = usePlayer();
  const { progress, grantXP } = useCharacterProgress();
  const [message, setMessage] = useState<string | null>(null);

  const claimRef = useLatestRef(() => {
    const today = toDayKey(new Date());
    const key = slotKey(ALMANAX_KEY);
    if (localStorage.getItem(key) === today) return;
    // Marca antes de dar: reabrir a página no mesmo instante não repete.
    localStorage.setItem(key, today);
    const xp = getAlmanaxXp(progress[player.character]?.level ?? 1);
    grantXP(player.character, xp);
    setMessage(
      `O Almanax abriu na página de hoje. Você ganhou ${xp} de XP (10% da barra).`,
    );
  });

  const claimedRef = useRef(false);
  useEffect(() => {
    if (claimedRef.current) return;
    claimedRef.current = true;
    claimRef.current();
  }, [claimRef]);

  const read = useCallback(() => setMessage(ALREADY_READ), []);

  return { message, setMessage, read };
}
