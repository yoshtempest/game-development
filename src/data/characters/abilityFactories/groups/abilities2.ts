import type { CharacterId } from "@/data/characters/list";
import type { ActiveAbility } from "@/utils/types/player/abilities";
import { DOMAIN_EXPANSIONS } from "@/data/characters/domainExpansions";
import { YVEL_WEAPONS } from "@/data/characters/yvel/yvelWeapons";
import { DRIKA_ARMS, DRIKA_SIGILO_HP_COST_RATIO } from "@/data/characters/drika/drikaArms";
import { DIVERGENT_FIST_COST } from "@/gameRules/battle/cursedEnergy";
import { YVEL_WEAPON_SWITCH_MANA_COST } from "@/gameRules/battle/mana";

import { createActiveAbility } from "../base";


/**
 * Expansão de Domínio do efeito base (`burst`): nome/descrição saem do registro
 * `DOMAIN_EXPANSIONS`, o dano é especial (mágico). O id é próprio
 * (`domainBurst`) porque o efeito é outro — o `domainExpansion` do marshadow é um
 * execute e continua declarando `damageType: "true"`.
 */
export function domainBurstAbility(characterId: CharacterId): ActiveAbility {
  const def = DOMAIN_EXPANSIONS[characterId];
  return createActiveAbility({
    id: "domainBurst",
    name: def.name,
    description: def.description,
    damageType: "magical",
  });
}


/**
 * Expansão de Domínio do natsuki (`kind: "muryokusho"`): o dreno é 0,2% da vida
 * MÁXIMA direto no HP, a cada 50ms — não passa pelo funil de armadura, então
 * `"true"` fixa a semântica (o mesmo caso do `domainExpansion` do marshadow).
 */
export function muryokushoAbility(characterId: CharacterId): ActiveAbility {
  const def = DOMAIN_EXPANSIONS[characterId];
  return createActiveAbility({
    id: "muryokusho",
    name: def.name,
    description: def.description,
    damageType: "true",
  });
}


export function hakaiAbility(characterId: CharacterId): ActiveAbility {
  const def = DOMAIN_EXPANSIONS[characterId];
  return createActiveAbility({
    id: "hakai",
    name: def.name,
    description: def.description,
    damageType: "true",
  });
}


/**
 * Unlimited Blade Works do yvel (`kind: "unlimitedBladeWorks"`): não causa
 * dano — abre a janela de troca livre de arma —, por isso não declara
 * `damageType` (o `domainBurst` que o yvel usava era mágico).
 */
export function unlimitedBladeWorksAbility(): ActiveAbility {
  const def = DOMAIN_EXPANSIONS.yvel;
  return createActiveAbility({
    id: "unlimitedBladeWorks",
    name: def.name,
    description: def.description,
  });
}


/** Sigilo da Drika: troca o braço em uso, pagando 5% da vida atual. */
/** Sigilo da Drika: troca o braço em uso, pagando parte da vida atual. */
export function sigiloAbility(): ActiveAbility {
  return createActiveAbility({
    id: "sigilo",
    name: "Sigilo",
    description: `Morde o dedo e desenha o pentagrama com sangue: troca o braço em uso, pagando ${Math.round(DRIKA_SIGILO_HP_COST_RATIO * 100)}% da vida atual. Escolha entre ${DRIKA_ARMS.length} braços.`,
  });
}


/** Troca de arma do Yvel: cada arma tem alcance e sprite próprios. */
export function weaponSwitchAbility(): ActiveAbility {
  return createActiveAbility({
    id: "weaponSwitch",
    name: "Trocar Arma",
    description: `Troca a arma aleatoriamente entre ${YVEL_WEAPONS.length} armas, cada uma com seu próprio alcance.`,
    cost: YVEL_WEAPON_SWITCH_MANA_COST,
  });
}


/** Punho Divergente do Natsuki: garante duas instâncias no próximo soco. */
export function divergentFistAbility(): ActiveAbility {
  return createActiveAbility({
    id: "divergentFist",
    name: "Punho Divergente",
    description:
      "O próximo golpe passa a ser um soco com 100% de chance de causar 2 instâncias de dano.",
    cost: DIVERGENT_FIST_COST,
  });
}
