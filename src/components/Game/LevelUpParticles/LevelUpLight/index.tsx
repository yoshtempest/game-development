import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

import { useBattleNavbar } from "@/contexts/Battle/BattleNavbarContext";
import { useNavbar } from "@/contexts/Navbar/NavbarContext";
import { effectsPath } from "@/utils/paths";

import styles from "./styles.module.css";

/** Duração total: raio, clarão e "LEVEL UP" (mesma janela das partículas). */
const LIGHT_MS = 2000;

type Anchor = { x: number; y: number; size: number };

/**
 * Animação de subir de nível (issue #734): o raio desce do topo até o chão
 * ocupando a altura toda da tela; quando toca o chão, um clarão cobre o
 * personagem e surge o "LEVEL UP".
 *
 * Vai por portal porque o sprite do jogador vive dentro de caixas com
 * `transform`: ali o `position: fixed` não alcança o topo da tela e o texto
 * sairia espelhado quando o personagem olha para a esquerda.
 */
export function LevelUpLight() {
  const markerRef = useRef<HTMLSpanElement>(null);
  const [anchor, setAnchor] = useState<Anchor | null>(null);
  const [finished, setFinished] = useState(false);

  // Recompensa de missão é coletada com o menu aberto: espera fechar para a
  // animação não passar escondida atrás dele.
  const { isNavOpen } = useNavbar();
  const { isBattleNavOpen } = useBattleNavbar();
  const [started, setStarted] = useState(false);
  const covered = isNavOpen || isBattleNavOpen;
  if (!covered && !started) setStarted(true);

  useLayoutEffect(() => {
    if (!started) return;
    const rect = markerRef.current?.getBoundingClientRect();
    if (!rect) return;
    setAnchor({
      x: rect.left + rect.width / 2,
      y: rect.top + rect.height / 2,
      size: rect.height,
    });
  }, [started]);

  useEffect(() => {
    if (!started) return;
    const id = setTimeout(() => setFinished(true), LIGHT_MS);
    return () => clearTimeout(id);
  }, [started]);

  if (finished) return null;

  return (
    <span ref={markerRef} className={styles.marker} aria-hidden>
      {anchor &&
        createPortal(
          <div className={styles.layer} aria-hidden>
            <img
              className={styles.light}
              style={{ left: anchor.x }}
              src={effectsPath("levelUp/centerLight.webp")}
              alt=""
              draggable={false}
            />
            <span
              className={styles.flash}
              style={{
                left: anchor.x,
                top: anchor.y,
                width: anchor.size * 1.6,
                height: anchor.size * 1.6,
              }}
            />
            <img
              className={styles.label}
              style={{
                left: anchor.x,
                top: anchor.y + 50,
                width: anchor.size * 1.6,
              }}
              src={effectsPath("levelUp/levelUp.webp")}
              alt=""
              draggable={false}
            />
          </div>,
          document.body,
        )}
    </span>
  );
}
