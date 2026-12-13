import { useState } from "react";
import { PartyPopper } from "lucide-react";

import { usePlayer } from "@/contexts/PlayerContext";
import { useAnimationsMenu } from "@/hooks/menu/useAnimations";

import { hideBrokenImage } from "@/utils/hideBrokenImage";
import { navbarIconPath, playerPath } from "@/utils/paths";

import styles from "./styles.module.css";

export function Animations() {
  const { options, selectedIndex, onSelect } = useAnimationsMenu();
  const { player } = usePlayer();
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <button
        onClick={() => setIsOpen((prev) => !prev)}
        className={styles.animationButton}
      >
        <img src={navbarIconPath("animations.webp")} alt="Animações" />
      </button>

      {isOpen && (
        <div className={styles.animationButtonsContainer}>
          <ul className={styles.list}>
            {options.map((option, index) => {
              const iconSrc = option.persistent
                ? playerPath(`/${player.character}/movement/${option.id}.webp`)
                : option.icon;

              return (
                <li
                  key={option.id}
                  className={`${styles.card} ${
                    index === selectedIndex ? styles.selected : ""
                  } ${option.disabled ? styles.disabled : ""}`}
                  title={option.label ?? option.id}
                  onClick={() => onSelect(index)}
                >
                  {iconSrc ? (
                    <img
                      loading="lazy"
                      decoding="async"
                      className={styles.icon}
                      src={iconSrc}
                      alt=""
                      onError={hideBrokenImage}
                    />
                  ) : (
                    <PartyPopper className={styles.icon} size={20} />
                  )}
                  {option.label && (
                    <span className={styles.label}>{option.label}</span>
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </>
  );
}
