import type { ActiveAbility } from "@/utils/types/player/abilities";
import {
  createActiveAbility,
  domainBurstAbility,
} from "@/data/characters/abilityFactories";
import {
  SAMUEL_GRIMOIRE_COOLDOWN_MS,
  SAMUEL_WEAPONS,
  SAMUEL_WEAPON_LABELS,
} from "@/data/characters/samurion/grimoire";
import {
  GUTS_SKILLS,
  GutsConstants,
  type GutsSkillId,
} from "@/data/characters/samurion/guts";
import { getDomainExpansion } from "@/data/characters/domainExpansions";
import { GRAN_REY_CERO_MAX_TICKS } from "@/data/characters/marshadow/granReyCero";
import { SAMUEL_GRIMOIRE_STAMINA_COST } from "@/data/characters/samurion/stamina";
import {
  ESCANOR_TENACITY_BONUS,
  SAMUEL_WEAPON_SKILLS,
  SamuelWeaponSkillConstants,
  type SamuelWeaponSkillId,
} from "@/data/characters/samurion/weaponSkills";

/**
 * Grimório de 5 folhas: troca a arma do Samuel na sequência fixa. O custo é em
 * stamina — `getEnergyName("samurion")` — e a descrição monta a ordem a partir
 * do registro para não divergir de `nextSamuelWeapon`.
 */
const grimoireAbility = createActiveAbility({
  id: "grimoire",
  name: "Grimório de 5 Folhas",
  description: `Abre o grimório e troca para a próxima arma: ${SAMUEL_WEAPONS.map((w) => SAMUEL_WEAPON_LABELS[w]).join(" → ")}. Cooldown de ${SAMUEL_GRIMOIRE_COOLDOWN_MS / 1000}s.`,
  cost: SAMUEL_GRIMOIRE_STAMINA_COST,
  cooldownMs: SAMUEL_GRIMOIRE_COOLDOWN_MS,
});

const GUTS_REQUIREMENT = "Espada do Guts na mão";

/** Habilidade que só existe com a espada do Guts: não ocupa slot de nível. */
function gutsAbility(
  id: GutsSkillId,
  name: string,
  description: string,
): ActiveAbility {
  const { cost, cooldownMs } = GUTS_SKILLS[id];
  return createActiveAbility({
    id,
    name,
    description: `${description} Cooldown de ${cooldownMs / 1000}s.`,
    cost,
    cooldownMs,
    requires: GUTS_REQUIREMENT,
    damageType: "physical",
  });
}

/** Habilidade do machado do Escanor ou do martelo da Diane. */
function weaponAbility(
  id: SamuelWeaponSkillId,
  name: string,
  description: string,
): ActiveAbility {
  const { cost, cooldownMs, weapon } = SAMUEL_WEAPON_SKILLS[id];
  return createActiveAbility({
    id,
    name,
    description: `${description} Cooldown de ${cooldownMs / 1000}s.`,
    cost,
    cooldownMs,
    requires: `${SAMUEL_WEAPON_LABELS[weapon]} na mão`,
    damageType: "physical",
  });
}

const eclipse = getDomainExpansion("samurion", "guts");
const cruelSun = getDomainExpansion("samurion", "escanor");

export const SAMUEL_ACTIVE_ABILITIES: ActiveAbility[] = [
  grimoireAbility,
  domainBurstAbility("samurion"),
  gutsAbility(
    "airSlash",
    "Corte Aéreo",
    `Dois golpes lançam um corte que percorre a arena. Ao encostar em um inimigo ele rasteja, causando até ${GRAN_REY_CERO_MAX_TICKS} vezes ${GUTS_SKILLS.airSlash.damage}x o ataque básico e empurrando.`,
  ),
  gutsAbility(
    "gutsDash",
    "Investida Sombria",
    `Avança, some nas sombras e reaparece nas costas do inimigo mais próximo com ${GUTS_SKILLS.gutsDash.damage}x o ataque básico e ${GutsConstants.DASH_CRIT_MULTIPLIER}x a chance de crítico.`,
  ),
  gutsAbility(
    "gutsThrust",
    "Estocada",
    `Estocada que atinge os inimigos logo à frente com ${GUTS_SKILLS.gutsThrust.damage}x o ataque básico.`,
  ),
  weaponAbility(
    "escanorDeepCut",
    "Corte Profundo",
    `Golpe pesado do machado que atinge os inimigos à frente com ${SAMUEL_WEAPON_SKILLS.escanorDeepCut.damage}x o ataque básico. Com o machado na mão, efeitos negativos duram ${ESCANOR_TENACITY_BONUS * 100}% menos.`,
  ),
  weaponAbility(
    "gladiusDagger",
    "Punhal Gladius",
    `Bate no chão e lança uma haste que crava no peito do inimigo mais próximo: ${SAMUEL_WEAPON_SKILLS.gladiusDagger.damage}x o ataque básico, com sangramento e lentidão por ${SamuelWeaponSkillConstants.LANCE_STUCK_MS / 1000}s.`,
  ),
  weaponAbility(
    "avalanche",
    "Avalanche",
    `Arremessa uma rocha no chão e uma avalanche percorre a arena, causando ${SAMUEL_WEAPON_SKILLS.avalanche.damage}x o ataque básico e levantando todos os inimigos.`,
  ),
  createActiveAbility({
    id: "eclipse",
    name: eclipse.name,
    description: eclipse.description,
    requires: GUTS_REQUIREMENT,
  }),
  createActiveAbility({
    id: "cruelSun",
    name: cruelSun.name,
    description: cruelSun.description,
    requires: "Machado do Escanor na mão",
    // Execute, como o Mugetsu: não há conta de dano para a armadura reduzir.
    damageType: "true",
  }),
];
