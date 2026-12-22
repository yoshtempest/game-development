/**
 * Pose de cada personagem enquanto carrega energia (#740). Quem não está aqui
 * segue no `idle`.
 */
const CHARGE_SPRITE_STATES: Partial<Record<CharacterId, PlayerState>> = {
  marshadow: "idle3",
  srGuaxinim: "idle2",
  ematron: "chargingKi",
};

/**
 * Estado usado para escolher o sprite: `charging` não tem arte com o próprio
 * nome, então vira a pose de carga do personagem. A Forma Vastolord não tem as
 * variantes de `idle` na pasta dela e fica no `idle`.
 */
export function resolveSpriteState(
  state: PlayerState,
  character: CharacterId,
  form?: "vastolordForm",
): PlayerState {
  if (state !== "charging") return state;
  if (form === "vastolordForm") return "idle";
  return CHARGE_SPRITE_STATES[character] ?? "idle";
}
