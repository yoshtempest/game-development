import { useEffect, useMemo, useRef, useState } from "react";
import type { SyntheticEvent } from "react";
import { useLatestRef } from "@/hooks/useLatestRef";
import { useTypewriter } from "@/hooks/interaction/useTypewriter";
import { useSettings } from "@/hooks/settings/useSetting";
import { useGameControls } from "@/contexts/GameControlsContext";
import { useAudio } from "@/hooks/audio/useAudio";
import { resolveAsset } from "@/utils/paths";

/**
 * Expressão de player: /assets/player/<char>/expressions/<expr>.webp.
 * Como alguns personagens não possuem a pasta expressions/, o fallback
 * precisa cair no default.webp da raiz do personagem, não em expressions/.
 */
const PLAYER_EXPRESSION_RE = /(\/assets\/player\/[^/]+)\/expressions\/[^/]+$/;

function resolveFallbackPath(resolvedSrc: string): string {
  const expression = resolvedSrc.match(PLAYER_EXPRESSION_RE);
  if (expression) {
    return `${expression[1]}/default.webp`;
  }
  return resolvedSrc.replace(/[^/]*$/, "default.webp");
}

interface Props {
  name: string;
  message: string;
  src?: string;
  soundSrc?: string;
  autoAdvanceOnSound?: boolean;
  onNext?: () => void;
  onSoundEnd?: () => void;
  imageClassName?: string;
}

export default function Talking({
  name,
  message,
  src,
  soundSrc,
  autoAdvanceOnSound,
  onNext,
  onSoundEnd,
  imageClassName,
}: Props) {
  const { dialogueSpeedMs } = useSettings();
  const { sfxVolume } = useAudio();
  const { displayedText, isComplete, skip } = useTypewriter(
    message,
    dialogueSpeedMs,
  );
  const { pushControls, activeControls } = useGameControls();

  const resolvedSrc = useMemo(() => (src ? resolveAsset(src) : ""), [src]);
  const fallbackSrc = useMemo(
    () => (resolvedSrc ? resolveAsset(resolveFallbackPath(resolvedSrc)) : ""),
    [resolvedSrc],
  );

  const handleImageError = (e: SyntheticEvent<HTMLImageElement>) => {
    const img = e.currentTarget;
    if (img.dataset.talkingFallback === "true") return;
    img.dataset.talkingFallback = "true";
    img.onerror = null;
    if (fallbackSrc) img.src = fallbackSrc;
  };

  const [animate, setAnimate] = useState(true);
  const prevNameRef = useRef(name);

  useEffect(() => {
    if (name !== prevNameRef.current) {
      setAnimate(true);
      prevNameRef.current = name;
    }
  }, [name]);

  const handleAnimationEnd = () => setAnimate(false);

  const sfxVolumeRef = useLatestRef(sfxVolume);

  const isCompleteRef = useLatestRef(isComplete);
  const skipRef = useLatestRef(skip);
  const onNextRef = useLatestRef(onNext);
  const onSoundEndRef = useLatestRef(onSoundEnd);

  // Mesma ordem do confirmar físico: primeiro completa a digitação, depois
  // avança. Devolve se a linha foi tratada aqui — quando não há `onNext` quem
  // avança é a camada de baixo (diálogo da cena/cutscene), então não pode
  // consumir o confirm e travar a conversa.
  const advance = () => {
    if (!isCompleteRef.current) {
      skipRef.current();
      return true;
    }
    if (!onNextRef.current) return false;
    onNextRef.current();
    return true;
  };
  const advanceRef = useLatestRef(advance);
  const activeControlsRef = useLatestRef(activeControls);

  useEffect(() => {
    const controls = {
      onUp: () => true,
      onDown: () => true,
      onLeft: () => true,
      onRight: () => true,
      onConfirm: () => advanceRef.current(),
    };

    const remove = pushControls(controls);
    return remove;
  }, [pushControls, advanceRef]);

  // Clique/toque reproduz o L: passa pela pilha de controles para respeitar o
  // que cada tela sabe fazer (diálogo, cutscene, popup) sem duplicar a regra.
  const handleAdvanceClick = () => {
    activeControlsRef.current.onConfirm?.();
  };

  useEffect(() => {
    if (!soundSrc) return;

    const audio = new Audio(resolveAsset(soundSrc));
    audio.volume = sfxVolumeRef.current / 100;
    audio.play().catch(() => {});

    if (autoAdvanceOnSound) {
      audio.addEventListener("ended", () => {
        onSoundEndRef.current?.();
      });
    }

    return () => {
      audio.pause();
      audio.src = "";
    };
  }, [soundSrc, autoAdvanceOnSound, onSoundEndRef, sfxVolumeRef]);

  return (
    <div
      className={`talkingContainer${animate ? " talkingContainer--animate" : ""}`}
      onAnimationEnd={handleAnimationEnd}
      onClick={handleAdvanceClick}
    >
      <div className="talking">
        <h1>{name}</h1>
        <h2>{displayedText}</h2>
        {isComplete && <span className="talkingNextHint" />}
      </div>
      {resolvedSrc && (
        <img
          loading="lazy"
          decoding="async"
          key={resolvedSrc}
          className={`talkingImage ${imageClassName ?? ""}`.trim()}
          src={resolvedSrc}
          alt={name}
          onError={handleImageError}
        />
      )}
    </div>
  );
}
