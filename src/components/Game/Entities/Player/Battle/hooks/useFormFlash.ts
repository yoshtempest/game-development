import { useEffect, useState } from "react";

import { isSamuelSummonPose } from "@/data/characters/samurion/battleSprites";

/** Duração do clarão; a animação `formFlash` do CSS usa o mesmo tempo. */
export const FORM_FLASH_MS = 400;

/**
 * Clarão da troca de forma do Samuel (#718): `true` enquanto ele deve aparecer
 * parado e todo branco.
 *
 * A forma vem do próprio conjunto de sprites (`weapon`), que também chega do
 * jogador remoto, então o parceiro e o oponente veem o clarão sem mensagem
 * nova. A pose de invocação do grimório ainda é a forma antiga e não conta.
 */
export function useFormFlash(character: CharacterId, weapon?: string): boolean {
  const form =
    character === "samurion" && weapon && !isSamuelSummonPose(weapon)
      ? weapon
      : null;
  const [shownForm, setShownForm] = useState(form);
  const [flashing, setFlashing] = useState(false);

  // Ajuste durante o render, e não em effect: o primeiro quadro da forma nova
  // já precisa sair branco.
  if (form !== null && form !== shownForm) {
    setShownForm(form);
    if (shownForm !== null) setFlashing(true);
  }

  useEffect(() => {
    if (!flashing) return;
    const timer = setTimeout(() => setFlashing(false), FORM_FLASH_MS);
    return () => clearTimeout(timer);
  }, [flashing, shownForm]);

  return flashing;
}
