/**
 * Endereço do tempest-gameroom que hospeda as salas online.
 *
 * Produção usa `https://gameroom.buscar.app.br`. Para desenvolver contra um
 * gameroom local, defina `VITE_GAMEROOM_URL=http://127.0.0.1:8000` no
 * `.env.local` (a origem do Vite, `http://localhost:5173`, precisa estar no
 * `CORS_ORIGINS` desse gameroom).
 */
export const GAMEROOM_BASE_URL: string =
  import.meta.env.VITE_GAMEROOM_URL || "https://gameroom.buscar.app.br";

/** Slug do jogo no catálogo `GET /api/games` do gameroom. */
export const GAMEROOM_GAME_SLUG = "jomasio-adventures";
