import { useEffect } from "react";
import { useAudio } from "@/hooks/audio/useAudio";
import { charactersSoundPath } from "@/utils/paths/song/charactersSoundPath";
import { npcSoundPath } from "@/utils/paths/song/npcSoundPath";
import type { BattleOutroResult } from "@/utils/types/battle/outro";

const OUTRO_SOUND_VOLUME = 1;

/** Personagem cujos `victory.mp3`/`defeat.mp3` cobrem quem não tem som próprio. */
const PLAYER_FALLBACK_CHARACTER = "srGuaxinim";

/**
 * Voz do jogador na fase de outro dele.
 *
 * - `assets/songs/soundEffects/player/characters/<character>/<result>.mp3`.
 * - Sem arquivo na pasta do personagem, toca o do `srGuaxinim` **do mesmo
 *   resultado** — tocar `defeat.mp3` numa vitória contradiz o retrato.
 * - O fallback só reage ao evento `error` do elemento (falha real de
 *   carregamento/404); a rejeição de `play()` vem de autoplay policy,
 *   interrupção ou cleanup e é ignorada.
 *
 * @param character Personagem do player.
 * @param type Resultado do ponto de vista do player.
 */
export function useBattleOutroSound(
  character: string,
  type: BattleOutroResult,
) {
  const { sfxVolume } = useAudio();

  useEffect(() => {
    const volume = (sfxVolume / 100) * OUTRO_SOUND_VOLUME;
    const playerSrc = charactersSoundPath(`${character}/${type}.mp3`).src;
    const playerFallbackSrc = charactersSoundPath(
      `${PLAYER_FALLBACK_CHARACTER}/${type}.mp3`,
    ).src;

    const playerAudio = new Audio();
    playerAudio.preload = "auto";
    playerAudio.volume = volume;

    let playerFallbackTriggered = false;

    const handlePlayerError = () => {
      if (playerFallbackTriggered || character === PLAYER_FALLBACK_CHARACTER) {
        return;
      }
      playerFallbackTriggered = true;
      playerAudio.src = playerFallbackSrc;
      playerAudio.play().catch(() => {});
    };

    playerAudio.addEventListener("error", handlePlayerError);
    playerAudio.src = playerSrc;
    playerAudio.play().catch(() => {});

    return () => {
      playerAudio.removeEventListener("error", handlePlayerError);
      playerAudio.pause();
      playerAudio.src = "";
    };
  }, [character, type, sfxVolume]);
}

/**
 * Voz do NPC na fase de outro dele, com o resultado do ponto de vista do NPC.
 *
 * O arquivo mora em `assets/songs/soundEffects/npc/<npcType>/<result>.mp3`.
 * NPC sem som fica em silêncio: não há fala genérica de áudio que sirva para
 * qualquer criatura. Cada fase toca só a própria voz, porque NPC e player agora
 * têm apresentações separadas (NPC primeiro, player depois).
 */
export function useBattleOutroNpcSound(
  npcType: string,
  type: BattleOutroResult,
) {
  const { sfxVolume } = useAudio();

  useEffect(() => {
    const volume = (sfxVolume / 100) * OUTRO_SOUND_VOLUME;
    const npcAudio = new Audio();
    npcAudio.preload = "auto";
    npcAudio.volume = volume;
    npcAudio.src = npcSoundPath(`${npcType}/${type}.mp3`).src;
    npcAudio.play().catch(() => {});

    return () => {
      npcAudio.pause();
      npcAudio.src = "";
    };
  }, [npcType, type, sfxVolume]);
}
