import { useState } from "react";

/**
 * Espelhamento horizontal alternado dos passos verticais (up/down):
 * passo 1 → `scaleX(1)`, passo 2 → `scaleX(-1)`, passo 3 → `scaleX(1)` …
 *
 * Só conta passos em que `isVertical` é `true`; andar para os lados não mexe na
 * fase. Devolve sempre `1` quando o passo atual não é vertical, então quem usa
 * o valor (player, pet, NPC) só precisa multiplicá-lo no eixo X — left/right
 * continuam com o espelhamento que já tinham.
 *
 * O par fica em estado local porque é puramente visual e é ajustado durante o
 * render (padrão do React para derivar de prop) para o flip cair no mesmo frame
 * do tile novo, sem atrasar um passo.
 */
export function useVerticalStepFlip(
  gridX: number,
  gridY: number,
  isVertical: boolean,
): 1 | -1 {
  const [state, setState] = useState({ gridX, gridY, verticalSteps: 0 });

  if (state.gridX !== gridX || state.gridY !== gridY) {
    setState({
      gridX,
      gridY,
      verticalSteps: state.verticalSteps + (isVertical ? 1 : 0),
    });
  }

  if (!isVertical || state.verticalSteps === 0) return 1;
  return state.verticalSteps % 2 === 1 ? 1 : -1;
}
