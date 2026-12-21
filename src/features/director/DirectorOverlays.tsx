import type { MessageCardConfig } from "@/utils/types/interaction";

import Talking from "@/components/Game/Interactions/Talking";
import { ImageModal } from "@/components/Game/Interactions/ImageModal";
import { MessageCard } from "@/components/Game/Interactions/MessageCard";

type Props = {
  popup: string | null;
  imageSrc: string | null;
  imageMessage: string | null;
  imageName: string | null;
  messageCardConfig: MessageCardConfig | null;
  onCloseImage: () => void;
  onCloseMessageCard: () => void;
};

/** Overlays da cena do diretor: fala do System, imagem e message card. */
export function DirectorOverlays({
  popup,
  imageSrc,
  imageMessage,
  imageName,
  messageCardConfig,
  onCloseImage,
  onCloseMessageCard,
}: Props) {
  return (
    <>
      {/* ✅ popup continua fora */}
      {popup && <Talking name="System" message={popup} />}

      {imageSrc && (
        <ImageModal
          src={imageSrc}
          message={imageMessage ?? undefined}
          name={imageName ?? undefined}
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
