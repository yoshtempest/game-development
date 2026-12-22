import {
  GAME_VIEWPORT_WIDTH_RATIO,
  MAP_GRID_COLS,
  MAP_GRID_ROWS,
} from "@/data/grid";
import { ProjectileConstants } from "@/data/projectile";

/** Mesmo `scaleFix` padrão do `useGameLayout`, que dimensiona a batalha. */
const BATTLE_SCALE_FIX = 3;

export function getReplayLayout(w: number, h: number) {
  const { MAP_WIDTH, MAP_HEIGHT } = ProjectileConstants;

  // O tamanho sai do espaço lógico da batalha, não do quadro do replay: a
  // camada inteira já é reduzida por `sx`/`sy`, e medir pelo quadro reduzia os
  // sprites duas vezes.
  const TILE =
    Math.min(
      (MAP_WIDTH * GAME_VIEWPORT_WIDTH_RATIO) / MAP_GRID_COLS,
      MAP_HEIGHT / MAP_GRID_ROWS,
    ) * BATTLE_SCALE_FIX;

  const PLAYER = TILE * 1.4;

  // A batalha só mostra a faixa central da tela: é essa largura que precisa
  // caber no quadro, senão quem está perto da parede fica de fora.
  const sx = w / (MAP_WIDTH * GAME_VIEWPORT_WIDTH_RATIO);
  const sy = h / MAP_HEIGHT;

  return {
    TILE,
    PLAYER,
    sx,
    sy,
  };
}
