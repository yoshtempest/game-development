import type { RefObject } from "react";

import { useOnline } from "@/contexts/OnlineContext";
import { useLatestRef } from "@/hooks/useLatestRef";

/**
 * Pode parar (ou desacelerar) o mundo por causa do que UM jogador fez?
 *
 * Numa sala online não: o congelamento é local de cada cliente, então o menu
 * ou a habilidade de um travaria a luta do outro (o líder roda a IA do NPC) ou
 * deixaria os dois fora de sincronia (issue #624). A Expansão de Domínio é a
 * exceção e não consulta esta regra; o hitstop de impacto também não, porque
 * é peso do golpe e dura menos de 100ms.
 *
 * Vem em ref porque quem pergunta são os disparos de habilidade, fora do
 * render.
 */
export function useWorldFreezeAllowedRef(): RefObject<boolean> {
  const { connected } = useOnline();
  return useLatestRef(!connected);
}
