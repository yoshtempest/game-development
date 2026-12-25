import { useCharacterUnlock } from "@/contexts/CharacterUnlockContext";
import { useCharacterVoice } from "@/hooks/audio/useCharacterVoice";
import { UnlockCard } from "@/components/Game/Unlock/UnlockCard";
import { getCharacterName } from "@/data/options/characters";
import { playerPath } from "@/utils/paths";

/**
 * Revelação de personagem desbloqueado (issue #143). A fila vem do
 * `CharacterUnlockContext`; o modal só mostra o primeiro e o `dismiss` revela o
 * próximo.
 */
export function CharacterUnlockModal() {
  const { current, dismiss } = useCharacterUnlock();
  const playVoice = useCharacterVoice();
  if (!current) return null;

  return (
    <UnlockCard
      key={current}
      headline="Novo personagem desbloqueado!"
      name={getCharacterName(current)}
      art={[
        playerPath(`/${current}/unlockment.webp`),
        playerPath(`/${current}/face.webp`),
      ]}
      onReveal={() => playVoice(current)}
      onDismiss={dismiss}
    />
  );
}
