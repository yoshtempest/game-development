/**
 * Viewport em orientação forçada landscape.
 *
 * O jogo foi projetado para landscape. Em aparelhos portrait o conteúdo é
 * rotacionado (ver `styles/viewport.css`); estes helpers devolvem as
 * dimensões virtuais já trocadas, para que o layout lendo `window.innerWidth`
 * / `innerHeight` raciocine sempre em coordenadas landscape.
 */
export function isPortraitViewport(): boolean {
  return window.innerHeight > window.innerWidth;
}

/** Dimensões virtuais sempre landscape (troca os eixos em portrait). */
export function getViewportSize(): { width: number; height: number } {
  const width = window.innerWidth;
  const height = window.innerHeight;
  if (height > width) return { width: height, height: width };
  return { width, height };
}

/**
 * Converte um ponto da tela (`clientX`/`clientY`) para o viewport virtual. Em
 * portrait o conteúdo gira 90° no sentido horário, então a direita do jogo é o
 * lado de baixo da tela; sem converter, empurrar para a direita virava "baixo".
 */
export function toGamePoint(
  clientX: number,
  clientY: number,
): { x: number; y: number } {
  if (!isPortraitViewport()) return { x: clientX, y: clientY };
  return { x: clientY, y: window.innerWidth - clientX };
}
