import { useEffect, useMemo } from "react";

import {
  useRegisterBattleEmote,
  type BattleEmoteHandler,
} from "@/contexts/Battle/BattleEmoteContext";

/**
 * Publica o emote da cena de batalha para o menu flutuante de animações.
 *
 * O objeto registrado só muda quando `available`/`usable`/`trigger` mudam —
 * `trigger` é estável (`useCallback`) e os dois booleanos mudam pouco, então a
 * cena não provoca re-render do menu a cada frame do player.
 */
export function useBattleEmoteRegistration(handler: BattleEmoteHandler): void {
  const register = useRegisterBattleEmote();
  const registration = useMemo(
    () => ({
      available: handler.available,
      usable: handler.usable,
      trigger: handler.trigger,
      sitAvailable: handler.sitAvailable,
      sit: handler.sit,
    }),
    [
      handler.available,
      handler.usable,
      handler.trigger,
      handler.sitAvailable,
      handler.sit,
    ],
  );

  useEffect(() => register(registration), [register, registration]);
}
