import type { ActiveAbility } from "@/utils/types/player/abilities";


/**
 * Fábrica genérica de habilidade ativa.
 *
 * Existe para que `kind` nunca seja escrito à mão nos registros e para que os
 * campos obrigatórios (`id`, `name`, `description`) sejam cobrados no ponto de
 * criação. Campos opcionais ficam com `ActiveAbility` — sem defaults escondidos
 * que mudariam o balanceamento de quem já existia.
 */
export function createActiveAbility(
  def: Omit<ActiveAbility, "kind">,
): ActiveAbility {
  return { kind: "active", ...def };
}
