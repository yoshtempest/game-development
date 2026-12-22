import type { ActiveAbility } from "@/utils/types/player/abilities";
import {
  createActiveAbility,
  domainBurstAbility,
} from "@/data/characters/abilityFactories";
import { YRA_SPELLS, YraConstants, type YraSpellId } from "./seals";

/** Magia que sai de um combo de selos: não ocupa slot de nível próprio. */
function sealSpell(
  id: YraSpellId,
  name: string,
  combo: string,
  description: string,
): ActiveAbility {
  const { cost, cooldownMs } = YRA_SPELLS[id];
  return createActiveAbility({
    id,
    name,
    description: `${description} Cooldown de ${cooldownMs / 1000}s.`,
    cost,
    cooldownMs,
    requires: combo,
    damageType: "magical",
  });
}

export const YRA_ACTIVE_ABILITIES: ActiveAbility[] = [
  createActiveAbility({
    id: "yraSeals",
    name: "Preparar",
    description:
      "Prepara os selos e abre as opções Conjurar, Derramar, Focar e Misturar. Cada uma canaliza e lança uma magia de água diferente. Tocar de novo fecha os selos.",
  }),
  sealSpell(
    "yraBlades",
    "Lâminas d'Água",
    "Preparar > Conjurar",
    `Dispara ${YraConstants.BLADE_ANGLES.length} lâminas em leque, cada uma com ${YRA_SPELLS.yraBlades.damage}x o ataque básico. De perto, várias acertam o mesmo inimigo.`,
  ),
  sealSpell(
    "yraHydroPump",
    "Hidro Bomba",
    "Preparar > Derramar",
    `Jato d'água que atinge todos à frente várias vezes, com ${YRA_SPELLS.yraHydroPump.damage}x o ataque básico por pulso, e empurra os inimigos.`,
  ),
  sealSpell(
    "yraCage",
    "Prisão d'Água",
    "Preparar > Focar",
    `Prende o inimigo mais próximo por ${YraConstants.CAGE_MS / 1000}s.`,
  ),
  sealSpell(
    "yraPortal",
    "Portal d'Água",
    "Preparar > Misturar > Canalizar",
    `Abre um portal onde ela está. Com dois abertos, quem entra em um sai no outro, e a Yra cura ${YraConstants.PORTAL_HEAL_RATIO * 100}% da vida máxima a cada travessia. Um terceiro portal substitui o mais antigo.`,
  ),
  sealSpell(
    "yraVortex",
    "Vórtice",
    "Preparar > Misturar > Conjurar",
    `Um vórtice arremessa o inimigo mais próximo para cima e causa ${YRA_SPELLS.yraVortex.damage}x o ataque básico.`,
  ),
  sealSpell(
    "yraClone",
    "Clone de Sombra",
    "Preparar > Misturar > Preparar",
    `Kagebunshin no Jutsu: cria um clone que luta sozinho por ${YraConstants.CLONE_MS / 1000}s. Ele se aproxima do inimigo mais próximo e arremessa uma lâmina d'água por segundo, com ${YRA_SPELLS.yraClone.damage}x o ataque básico.`,
  ),
  domainBurstAbility("yra"),
];
