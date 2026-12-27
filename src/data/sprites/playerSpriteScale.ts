/**
 * Exceções de escala para sprites do jogador.
 *
 * Chave: caminho do sprite (sem extensão). Pode incluir ou não o prefixo
 * `/assets/` ou `assets/` — a comparação normaliza.
 * Valor: multiplicador de tamanho (padrão implícito = 1).
 *
 * Exemplo:
 *   "player/marshadow/movement/right": 1.5
 */
export const PLAYER_SPRITE_SCALE: Record<string, number> = {
  "player/marshadow/movement/movingRight": 1.3,
  "player/camyKaze/inFight/jump/jump": 0.8,
  "player/camyKaze/inFight/jump/falling": 0.8,
  "player/marshadow/movement/up": 1.1,
  "player/marshadow/inFight/default/idle/idle3": 1.3,
  "player/natsuki/expressions/defeat": 0.5,
  "player/natsuki/movement/sitting": 0.8,
  "player/ematron/movement/movingDown": 0.9,
  "player/ematron/movement/movingUp": 0.9,
};

function normalizeSpriteKey(value: string): string {
  return value
    .replace(/^https?:\/\/[^/]+/i, "")
    .replace(/^.*?\/assets\//, "")
    .replace(/^assets\//, "")
    .replace(/^\/+/, "")
    .replace(/\/+/g, "/") // Remove barras duplicadas
    .replace(/\.(webp|png|jpg|jpeg|gif|svg)$/i, "");
}

/** Retorna o multiplicador de escala para o sprite (1 quando não há exceção). */
export function getPlayerSpriteScale(src: string): number {
  const key = normalizeSpriteKey(src);
  return PLAYER_SPRITE_SCALE[key] ?? 1;
}
