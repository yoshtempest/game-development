import { npcPath, playerPath } from "@/utils/paths";
import { getMirrorPortrait, MIRROR_NPC } from "@/utils/npc/mirrorSprite";
import styles from "./styles.module.css";
import { useEffect, useRef } from "react";
import { useAudio } from "@/hooks/audio/useAudio";
import { useGameControls } from "@/contexts/GameControlsContext";
import { useSoundEffects } from "@/contexts/SoundEffectsContext";
import { usePlayerActions } from "@/contexts/PlayerContext";
import { useLatestRef } from "@/hooks/useLatestRef";
import { FleeButton } from "@/components/Game/Battle/Buttons/Run";
import { sfx } from "@/utils/paths";

/** Fala de todo alfa ao entrar na luta (#41). */
const ALFA_LINE = "Eu não sou como vocês, eu sou diferente, Eu sou melhor!";

type Props = {
  playerCharacter: string;
  npcType: string;
  introAudioSrc?: string;
  onSkip: () => void;
  onFlee: () => void;
  isAlfa?: boolean;
};

export function BattleIntro({
  playerCharacter,
  npcType,
  introAudioSrc = "/battle/onePiece.mp3",
  onSkip,
  onFlee,
  isAlfa = false,
}: Props) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const { sfxVolume } = useAudio();
  const sfxVolumeRef = useLatestRef(sfxVolume);
  const { pushControls } = useGameControls();
  const { playSound, stopSound } = useSoundEffects();
  const { setMode } = usePlayerActions();

  useEffect(() => {
    const audio = sfx(introAudioSrc);

    audio.volume = 0.5 * (sfxVolumeRef.current / 100);
    audio.currentTime = 0;

    audio.play().catch(() => {
      // evita erro de autoplay bloqueado
    });

    audioRef.current = audio;

    return () => {
      audio.pause();
      audio.currentTime = 0;
    };
  }, [sfxVolumeRef, introAudioSrc]);

  // Narração do "Ready? → Fight!": acompanha o texto da intro e é cortada junto
  // com ela quando o jogador pula ou foge.
  useEffect(() => {
    playSound("readyFight");
    return () => stopSound("readyFight");
  }, [playSound, stopSound]);

  const handleSkip = () => {
    // para o áudio antes de sair
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }

    onSkip();
  };

  const handleFlee = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }

    playSound("run");
    setMode("explore");
    onFlee();
  };

  const handleSkipRef = useLatestRef(handleSkip);
  const handleFleeRef = useLatestRef(handleFlee);

  useEffect(() => {
    const controls = {
      onUp: () => true,
      onDown: () => true,
      onLeft: () => true,
      onRight: () => true,
      onConfirm: () => {
        handleSkipRef.current();
        return true;
      },
      onCancel: () => {
        handleFleeRef.current();
        return true;
      },
    };

    const remove = pushControls(controls);
    return remove;
  }, [pushControls, handleFleeRef, handleSkipRef]);
  return (
    <div className="overlay">
      <div className={styles.left}>
        <img
          loading="lazy"
          decoding="async"
          src={playerPath(`/${playerCharacter}/expressions/default.webp`)}
          alt=""
        />
      </div>

      <div className={styles.center}>
        <div className={`${styles.combatText} ${styles.ready}`}>Ready?</div>
        <div className={`${styles.combatText} ${styles.fight}`}>Fight!</div>
      </div>

      <div className={styles.right}>
        {isAlfa && <div className={styles.alfaBadge}>ALFA</div>}
        {isAlfa && <p className={styles.alfaLine}>{ALFA_LINE}</p>}
        <img
          loading="lazy"
          decoding="async"
          src={
            npcType === MIRROR_NPC
              ? getMirrorPortrait(playerCharacter)
              : npcPath(`/${npcType}/right.webp`)
          }
          alt=""
          onError={(e) => {
            const img = e.currentTarget;

            if (img.dataset.fallback === "right") {
              img.dataset.fallback = "walk";
              img.src = npcPath(`/${npcType}/walk.webp`);
            } else if (img.dataset.fallback === "walk") {
              // Mahoraga, Baal e outros chefes só têm a arte de frente.
              img.dataset.fallback = "none";
              img.src = npcPath(`/${npcType}/default.webp`);
            }
          }}
          data-fallback="right"
        />
      </div>

      <button className={styles.skip} onClick={handleSkip}>
        Pular
      </button>

      <div className={styles.fleeContainer}>
        <FleeButton onClick={handleFlee} />
      </div>
    </div>
  );
}
