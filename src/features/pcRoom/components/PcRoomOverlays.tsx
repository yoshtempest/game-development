import type { MessageCardConfig } from "@/utils/types/interaction";
import Talking from "@/components/Game/Interactions/Talking";
import { ImageModal } from "@/components/Game/Interactions/ImageModal";
import { MessageCard } from "@/components/Game/Interactions/MessageCard";

import styles from "../styles.module.css";

type Props = {
  showClassModal: boolean;
  classes: PlayerClass[];
  selectedIndex: number;
  activateIndex: (index: number) => void;
  popup: string | null;
  image: {
    src: string;
    message: string | null;
    name: string | null;
  } | null;
  onCloseImage: () => void;
  messageCardConfig: MessageCardConfig | null;
  onCloseMessageCard: () => void;
};

/**
 * Overlays do quarto do PC: escolha de classe, popup do sistema, imagem e
 * cartão de mensagem. Ficam fora do `SceneBase` para preservar a camada
 * acima do mundo.
 */
export function PcRoomOverlays({
  showClassModal,
  classes,
  selectedIndex,
  activateIndex,
  popup,
  image,
  onCloseImage,
  messageCardConfig,
  onCloseMessageCard,
}: Props) {
  return (
    <>
      {showClassModal && (
        <div className={`overlay ${styles.classModal}`}>
          <h1>Escolha sua classe</h1>

          <div className={styles.classList}>
            {classes.map((cls, index) => (
              <div
                key={cls}
                className={`${styles.classItem} ${
                  index === selectedIndex ? styles.selected : ""
                }`}
                onClick={() => activateIndex(index)}
              >
                {index === selectedIndex && <span className="cursor">▼</span>}

                <h3>{cls}</h3>

                {cls === "fracote" && <p>-1 no deliciômetro</p>}
                {cls === "idiota" && <p>-8% dano recebido</p>}
                {cls === "amostradinho" && <p>+1% dano causado</p>}
              </div>
            ))}
          </div>

          <p>
            Sua classe influencia todos os personagens e pode ser alterada
            futuramente
          </p>
        </div>
      )}

      {popup && <Talking name="Sistema" message={popup} />}

      {image && (
        <ImageModal
          src={image.src}
          message={image.message ?? undefined}
          name={image.name ?? undefined}
          onClose={onCloseImage}
        />
      )}

      {messageCardConfig && (
        <MessageCard
          title={messageCardConfig.title}
          subtitle={messageCardConfig.subtitle}
          description={messageCardConfig.description}
          numberedCount={messageCardConfig.numberedCount}
          onClose={onCloseMessageCard}
        />
      )}
    </>
  );
}
